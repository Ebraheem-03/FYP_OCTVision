import torch
import numpy as np
import cv2
import requests
import torchvision.models as models
import torchvision.transforms as transforms
from fastapi import FastAPI, UploadFile, Form
from fastapi.responses import JSONResponse
from PIL import Image, ImageDraw, ImageFont
import os
import base64
from io import BytesIO
from dotenv import load_dotenv
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware


load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# --- 1) LOAD BINARY “OCT vs Random” MODEL ---
binary_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

BINARY_MODEL_PATH = "FA21-CS22-OCTVision_binary_model.pth"

binary_model = models.resnet18(pretrained=True)
binary_model.fc = torch.nn.Linear(binary_model.fc.in_features, 2)
binary_model.load_state_dict(torch.load(BINARY_MODEL_PATH, map_location="cpu"))
binary_model.eval()

MODEL_PATH = "FA21-CS22-OCTVision_inceptionv3_model.pth"
model = torch.load(MODEL_PATH, map_location=torch.device('cpu'), weights_only=False)
model.eval()

CLASS_NAMES = ['CNV', 'DME', 'DRUSEN', 'NORMAL']

transform = transforms.Compose([
    transforms.Resize((299, 299)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])

API_KEY = os.getenv("GROQ_API_KEY")
GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

def predict_binary(img: Image.Image):
    """Return (is_oct:bool, confidence:float) for OCT vs Random."""
    x = binary_transform(img).unsqueeze(0)
    with torch.no_grad():
        logits = binary_model(x)
        probs = torch.nn.functional.softmax(logits, dim=1)
        conf, idx = probs.max(1)
    # idx == 0  → OCT class, idx == 1 → Random
    return (idx.item() == 0), conf.item() * 100

def predict_image(image: Image.Image):
    image = transform(image).unsqueeze(0)
    with torch.no_grad():
        outputs = model(image)
        probabilities = torch.nn.functional.softmax(outputs, dim=1)
        confidence, predicted_idx = torch.max(probabilities, 1)
    predicted_class = CLASS_NAMES[predicted_idx.item()]
    return predicted_class, confidence.item() * 100


def calculate_activation_area_percent(heatmap_np, threshold=0.6):
    """Calculate percentage of pixels above activation threshold (normalized 0-1)."""
    activation_mask = heatmap_np >= threshold
    activation_area = np.sum(activation_mask)
    total_area = heatmap_np.size
    return (activation_area / total_area) * 100


def generate_medical_report(predicted_class, severity, activation_percent, patient_name, patient_id, doctor_name, doctor_id):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    prompt = f"""
Generate a short ophthalmology OCT report.

Patient: {patient_name} (ID: {patient_id})
Doctor: {doctor_name} (ID: {doctor_id})
Condition: {predicted_class}
Severity: {severity}
Activation Area: {activation_percent:.2f}%
Date: {timestamp}

- Describe the condition in 1 line.
- State implications in 1-2 lines.
- Recommend next medical steps in 2 lines.

Conclude in under 500 tokens.
"""

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
    }

    data = {
        "model": "llama-3.1-8b-instant",
        "messages": [
            {"role": "system", "content": "You are a medical expert generating ophthalmology reports."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 500,
    }

    response = requests.post(GROQ_URL, headers=headers, json=data)
    if response.status_code == 200:
        return response.json()["choices"][0]["message"]["content"]
    else:
        return f"Error: {response.status_code}, {response.text}"


def apply_gradcam(image: Image.Image):
    image_tensor = transform(image).unsqueeze(0)
    image_tensor.requires_grad = True

    def get_last_conv_layer(model):
        for name, module in reversed(list(model.named_modules())):
            if isinstance(module, torch.nn.Conv2d):
                return module
        return None

    target_layer = get_last_conv_layer(model)
    if target_layer is None:
        raise RuntimeError("No conv layer found.")

    activations, gradients = None, None

    def forward_hook(module, input, output):
        nonlocal activations
        activations = output

    def backward_hook(module, grad_in, grad_out):
        nonlocal gradients
        gradients = grad_out[0]

    forward_handle = target_layer.register_forward_hook(forward_hook)
    backward_handle = target_layer.register_backward_hook(backward_hook)

    output = model(image_tensor)
    class_idx = torch.argmax(output).item()
    pred_class = output[0, class_idx]
    model.zero_grad()
    pred_class.backward()

    forward_handle.remove()
    backward_handle.remove()

    pooled_gradients = torch.mean(gradients, dim=[0, 2, 3])
    for i in range(activations.shape[1]):
        activations[:, i, :, :] *= pooled_gradients[i]

    heatmap = torch.mean(activations, dim=1).squeeze().cpu().detach().numpy()
    heatmap = np.maximum(heatmap, 0)

    heatmap_normalized = heatmap / np.max(heatmap) if np.max(heatmap) != 0 else heatmap
    activation_percent = calculate_activation_area_percent(heatmap_normalized)

    heatmap_resized = cv2.resize(heatmap_normalized, (image.width, image.height))
    heatmap_colored = np.uint8(255 * heatmap_resized)
    heatmap_colored = cv2.applyColorMap(heatmap_colored, cv2.COLORMAP_JET)

    original_image = np.array(image)
    overlayed_image = cv2.addWeighted(original_image, 0.7, heatmap_colored, 0.3, 0)

    pil_overlay = Image.fromarray(overlayed_image)
    pil_original = Image.fromarray(original_image)

    buffer = BytesIO()
    pil_overlay.save(buffer, format="JPEG")
    heatmap_base64 = base64.b64encode(buffer.getvalue()).decode("utf-8")

    return heatmap_base64, pil_original, pil_overlay, activation_percent


def generate_annotated_animation(base_image: Image.Image, heatmap_image: Image.Image):
    frames = []
    width, height = base_image.size

    steps = [
        "Original OCT Scan",
        "Model Activation Overlay",
        "Attention Region Highlighted",
        "Final Diagnostic Visualization"
    ]

    for i, text in enumerate(steps):
        blend = i / len(steps)
        blended = cv2.addWeighted(np.array(base_image), 1 - blend, np.array(heatmap_image), blend, 0)
        frame = Image.fromarray(blended)

        draw = ImageDraw.Draw(frame)
        font = ImageFont.load_default()

        text_w, text_h = draw.textbbox((0, 0), text, font)[2:]

        pos = ((width - text_w) // 2, height - text_h - 10)
        draw.rectangle([pos[0]-10, pos[1]-5, pos[0]+text_w+10, pos[1]+text_h+5], fill="black")
        draw.text(pos, text, font=font, fill="white")
        frames.append(frame)

    gif_buffer = BytesIO()
    frames[0].save(gif_buffer, format='GIF', save_all=True, append_images=frames[1:], duration=1200, loop=0)
    return base64.b64encode(gif_buffer.getvalue()).decode("utf-8")


@app.post("/predict/")
async def predict(
    file: UploadFile,
    patient_name: str = Form(...),
    patient_id: str = Form(...),
    doctor_name: str = Form(...),
    doctor_id: str = Form(...)
):
    try:
        image = Image.open(file.file).convert("RGB")
        
                # ---- STEP A: Binary OCT check ----
        is_oct, bin_conf = predict_binary(image)
        if not is_oct or bin_conf < 50:
            return JSONResponse(
                status_code=400,
                content={"error": "This is not an OCT scan. Please upload a valid OCT image."}
            )

        predicted_class, confidence = predict_image(image)

        if confidence < 50:
            return JSONResponse(content={
                "error": "Unable to read OCT scan. Please upload a valid OCT image."
            }, status_code=400)
            
        if predicted_class == "NORMAL":
            # --- For NORMAL cases ---
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            healthy_report = f"""
Ophthalmology OCT Report

Patient: {patient_name} (ID: {patient_id})
Doctor: {doctor_name} (ID: {doctor_id})
Condition: NORMAL
Date: {timestamp}

- The OCT scan shows a healthy retina with no signs of disease.
- No abnormalities, swelling, or degeneration observed.
- No medical intervention needed. Recommend routine annual eye check-ups.
            """.strip()


            # Load local images as base64
            with open("static/default_heatmap.jpg", "rb") as img_file:
                heatmap_base64 = base64.b64encode(img_file.read()).decode('utf-8')

            with open("static/default_animation.gif", "rb") as gif_file:
                animation_base64 = base64.b64encode(gif_file.read()).decode('utf-8')

            # Static values for fields missing in "healthy" case
            severity = "None"
            activation_percent = 0.00
            report = healthy_report  # or use "No signs of disease detected." if needed

            # Final JSON response
            return JSONResponse(content={
                "patient": {"name": patient_name, "id": patient_id},
                "doctor": {"name": doctor_name, "id": doctor_id},
                "classification": {
                    "class": predicted_class,
                    "confidence": f"{confidence:.2f}%"
                },
                "severity": severity,
                "activation_area_percent": f"{activation_percent:.2f}%",
                "report": report,
                "heatmap_base64": heatmap_base64,
                "heatmap_animation_base64": animation_base64
            })

            # return JSONResponse(content={
            #     "patient": {"name": patient_name, "id": patient_id},
            #     "doctor": {"name": doctor_name, "id": doctor_id},
            #     "classification": {
            #         "class": predicted_class,
            #         "confidence": f"{confidence:.2f}%"
            #     },
            #     "report": healthy_report
            # })

        heatmap_base64, base_img, heatmap_img, activation_percent = apply_gradcam(image)

        # Determine severity based on activation area
        if activation_percent < 10:
            severity = "Mild"
        elif activation_percent < 20:
            severity = "Moderate"
        else:
            severity = "Severe"

        report = generate_medical_report(
            predicted_class, severity, activation_percent,
            patient_name, patient_id, doctor_name, doctor_id
        )

        animation_base64 = generate_annotated_animation(base_img, heatmap_img)

        return JSONResponse(content={
            "patient": {"name": patient_name, "id": patient_id},
            "doctor": {"name": doctor_name, "id": doctor_id},
            "classification": {
                "class": predicted_class,
                "confidence": f"{confidence:.2f}%"
            },
            "severity": severity,
            "activation_area_percent": f"{activation_percent:.2f}%",
            "report": report,
            "heatmap_base64": heatmap_base64,
            "heatmap_animation_base64": animation_base64
        })

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)