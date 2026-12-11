"""Measure OCTVision's classifier on the held-out OCT test split.

Uses the same preprocessing as server/flask_model/main.py. Writes
eval/results.json and eval/RESULTS.md. Also runs the OCT-or-not gate
(ResNet18) on every test scan to see how many real scans it would refuse.
"""
import json, os, sys, time
import torch, torchvision.models as models, torchvision.transforms as T
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(HERE, "..", "server", "flask_model")
DATA = os.path.join(HERE, "data", "test")
CLASSES = ["CNV", "DME", "DRUSEN", "NORMAL"]
NORM = T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
tf_main = T.Compose([T.Resize((299, 299)), T.ToTensor(), NORM])
tf_gate = T.Compose([T.Resize((224, 224)), T.ToTensor(), NORM])

torch.set_num_threads(os.cpu_count() or 2)
model = torch.load(os.path.join(MODEL_DIR, "FA21-CS22-OCTVision_inceptionv3_model.pth"),
                   map_location="cpu", weights_only=False).eval()
gate = models.resnet18()
gate.fc = torch.nn.Linear(gate.fc.in_features, 2)
gate.load_state_dict(torch.load(os.path.join(MODEL_DIR, "FA21-CS22-OCTVision_binary_model.pth"), map_location="cpu"))
gate.eval()

items = [(os.path.join(DATA, c, f), i) for i, c in enumerate(CLASSES)
         for f in sorted(os.listdir(os.path.join(DATA, c)))]
conf = [[0] * 4 for _ in range(4)]
gate_refused = 0
t0 = time.time()
B = 32
for s in range(0, len(items), B):
    batch = items[s:s + B]
    imgs = [Image.open(p).convert("RGB") for p, _ in batch]
    with torch.no_grad():
        pred = model(torch.stack([tf_main(im) for im in imgs])).argmax(1).tolist()
        g = gate(torch.stack([tf_gate(im) for im in imgs])).argmax(1).tolist()
    for (_, y), p, gi in zip(batch, pred, g):
        conf[y][p] += 1
        gate_refused += int(gi != 0)
secs = time.time() - t0

n = len(items)
correct = sum(conf[i][i] for i in range(4))
per = {}
for i, c in enumerate(CLASSES):
    tp = conf[i][i]
    fn = sum(conf[i]) - tp
    fp = sum(conf[r][i] for r in range(4)) - tp
    per[c] = {"n": sum(conf[i]), "precision": round(tp / (tp + fp), 4) if tp + fp else 0.0,
              "recall": round(tp / (tp + fn), 4) if tp + fn else 0.0}
src = json.load(open(os.path.join(HERE, "data", "source.json")))
res = {"test_images": n, "accuracy": round(correct / n, 4), "correct": correct,
       "per_class": per, "confusion": {"rows_true_cols_pred": CLASSES, "matrix": conf},
       "gate_refused_real_scans": gate_refused, "seconds_cpu": round(secs, 1),
       "torch": torch.__version__, "source": src}
json.dump(res, open(os.path.join(HERE, "results.json"), "w"), indent=2)

lines = ["# OCTVision test results", "",
         f"Held-out OCT test split from Kermany et al. (Mendeley, version {src['mendeley_version']}, `{src['archive']}`), "
         f"{n} images. Same preprocessing as the app. Re-run with the **Evaluate** workflow.", "",
         f"**Accuracy: {correct}/{n} = {correct / n:.1%}**", "",
         "| Class | Images | Precision | Recall |", "| --- | --- | --- | --- |"]
lines += [f"| {c} | {per[c]['n']} | {per[c]['precision']:.3f} | {per[c]['recall']:.3f} |" for c in CLASSES]
lines += ["", "Confusion matrix (rows = true class, columns = predicted):", "",
          "| | " + " | ".join(CLASSES) + " |", "| --- |" + " --- |" * 4]
lines += [f"| {CLASSES[i]} | " + " | ".join(str(v) for v in conf[i]) + " |" for i in range(4)]
lines += ["", f"The OCT-or-not gate refused {gate_refused} of {n} real test scans.",
          "", "These scans come from the public dataset's own test split, kept apart from its training images by patient. "
          "The team trained on that dataset's training split, but the exact training run can't be re-checked now, so treat this as the dataset's standard benchmark, not a clinical validation."]
open(os.path.join(HERE, "RESULTS.md"), "w").write("\n".join(lines) + "\n")
print("\n".join(lines))
