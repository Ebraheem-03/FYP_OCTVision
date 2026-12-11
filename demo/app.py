"""OCTVision demo: classify a retinal OCT scan and show where the model looked.

Research demo from a B.Sc. final-year project. Not a medical device and not for diagnosis.
Weights and example scans are fetched from the public GitHub repo at start-up.
"""
import json, os, urllib.request
import cv2
import gradio as gr
import numpy as np
import torch
import torchvision.models as models
import torchvision.transforms as T
from PIL import Image

REPO = "Ebraheem-03/FYP_OCTVision"
RAW = f"https://raw.githubusercontent.com/{REPO}/main"
WEIGHTS = {
    "main": "server/flask_model/FA21-CS22-OCTVision_inceptionv3_model.pth",
    "gate": "server/flask_model/FA21-CS22-OCTVision_binary_model.pth",
}
CLASSES = ["CNV", "DME", "DRUSEN", "NORMAL"]
NAMES = {
    "CNV": "Choroidal neovascularization (CNV)",
    "DME": "Diabetic macular edema (DME)",
    "DRUSEN": "Drusen",
    "NORMAL": "Normal",
}
os.makedirs("cache/examples", exist_ok=True)


def fetch(path, dest):
    if not os.path.exists(dest):
        urllib.request.urlretrieve(f"{RAW}/{path}", dest)
    return dest


main_path = fetch(WEIGHTS["main"], "cache/main.pth")
gate_path = fetch(WEIGHTS["gate"], "cache/gate.pth")
model = torch.load(main_path, map_location="cpu", weights_only=False).eval()
gate = models.resnet18()
gate.fc = torch.nn.Linear(gate.fc.in_features, 2)
gate.load_state_dict(torch.load(gate_path, map_location="cpu"))
gate.eval()

NORM = T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
tf_main = T.Compose([T.Resize((299, 299)), T.ToTensor(), NORM])
tf_gate = T.Compose([T.Resize((224, 224)), T.ToTensor(), NORM])
last_conv = [m for m in model.modules() if isinstance(m, torch.nn.Conv2d)][-1]


def examples():
    try:
        req = urllib.request.Request(f"https://api.github.com/repos/{REPO}/contents/demo/examples",
                                     headers={"User-Agent": "octvision-space"})
        items = json.load(urllib.request.urlopen(req, timeout=20))
        return [[fetch(f"demo/examples/{i['name']}", f"cache/examples/{i['name']}")]
                for i in items if i["name"].lower().endswith((".jpeg", ".jpg", ".png"))]
    except Exception:  # noqa: BLE001 - examples are optional
        return []


def gradcam(img):
    acts, grads = {}, {}
    h1 = last_conv.register_forward_hook(lambda m, i, o: acts.update(a=o))
    h2 = last_conv.register_full_backward_hook(lambda m, gi, go: grads.update(g=go[0]))
    try:
        x = tf_main(img).unsqueeze(0).requires_grad_(True)
        out = model(x)
        idx = int(out.argmax(1))
        model.zero_grad()
        out[0, idx].backward()
    finally:
        h1.remove(); h2.remove()
    w = grads["g"].mean(dim=(2, 3), keepdim=True)
    cam = torch.relu((w * acts["a"]).sum(1)).squeeze().detach().numpy()
    cam = cam / cam.max() if cam.max() > 0 else cam
    base = np.array(img)
    heat = cv2.applyColorMap(np.uint8(255 * cv2.resize(cam, (base.shape[1], base.shape[0]))), cv2.COLORMAP_JET)
    heat = cv2.cvtColor(heat, cv2.COLOR_BGR2RGB)
    return Image.fromarray(cv2.addWeighted(base, 0.65, heat, 0.35, 0))


def analyse(image):
    if image is None:
        raise gr.Error("Upload an OCT scan first.")
    img = image.convert("RGB")
    with torch.no_grad():
        g = torch.softmax(gate(tf_gate(img).unsqueeze(0)), 1)[0]
        p = torch.softmax(model(tf_main(img).unsqueeze(0)), 1)[0]
    if int(g.argmax()) != 0:
        return ({}, None, f"This doesn't look like a retinal OCT scan (gate confidence {g.max().item():.0%}). "
                "The classifier only works on OCT B-scans.")
    probs = {NAMES[c]: float(p[i]) for i, c in enumerate(CLASSES)}
    top = CLASSES[int(p.argmax())]
    note = (f"Most likely: {NAMES[top]} ({p.max().item():.0%}). The heatmap shows which parts of the scan "
            "pushed the model toward that answer. Research demo only: not a diagnosis.")
    return probs, gradcam(img), note


with gr.Blocks(title="OCTVision") as demo:
    gr.Markdown(
        "# OCTVision\n"
        "Sorts a retinal OCT scan into **CNV, DME, drusen or normal** with an Inception V3 model, and shows a "
        "Grad-CAM heatmap of where it looked. A ResNet18 gate first checks that the image is an OCT scan.\n\n"
        "B.Sc. final-year project at COMSATS University Islamabad by Syed Ebraheem Hammad Gillani (model and ML), "
        "Muhammad Farooq Sheikh (web app) and Sibt E Hassan (APIs, explainability, LLM reports). "
        "[Code and test results](https://github.com/Ebraheem-03/FYP_OCTVision). "
        "**Research demo, not a medical device.**"
    )
    with gr.Row():
        with gr.Column():
            inp = gr.Image(type="pil", label="OCT scan")
            btn = gr.Button("Analyse", variant="primary")
        with gr.Column():
            label = gr.Label(num_top_classes=4, label="Prediction")
            cam = gr.Image(label="Grad-CAM heatmap")
            msg = gr.Markdown()
    ex = examples()
    if ex:
        gr.Examples(ex, inputs=inp, label="Example scans from the public test set (Kermany et al., CC BY 4.0)")
    btn.click(analyse, inp, [label, cam, msg])

if __name__ == "__main__":
    demo.launch()
