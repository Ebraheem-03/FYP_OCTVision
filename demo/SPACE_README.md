---
title: OCTVision
emoji: 👁️
colorFrom: indigo
colorTo: yellow
sdk: gradio
sdk_version: 6.33.0
python_version: "3.11"
app_file: app.py
pinned: false
short_description: Retinal OCT scan classifier with Grad-CAM heatmaps
---

# OCTVision

Sorts a retinal OCT scan into CNV, DME, drusen or normal with an Inception V3 model, and shows a Grad-CAM heatmap of where the model looked. A ResNet18 gate first checks that the image is an OCT scan.

On the public test split of Kermany et al.'s dataset (1,000 scans, 250 per class) the classifier gets 987 right (98.7%). The gate wrongly refuses 38 of those 1,000 real scans. Full results and the script to reproduce them: [github.com/Ebraheem-03/FYP_OCTVision](https://github.com/Ebraheem-03/FYP_OCTVision/blob/main/eval/RESULTS.md).

B.Sc. final-year project at COMSATS University Islamabad by Syed Ebraheem Hammad Gillani (model and ML), Muhammad Farooq Sheikh (web app) and Sibt E Hassan (APIs, explainability, LLM reports).

Research demo, not a medical device and not for diagnosis. Example scans: Kermany, Zhang and Goldbaum (2018), Mendeley Data, CC BY 4.0.
