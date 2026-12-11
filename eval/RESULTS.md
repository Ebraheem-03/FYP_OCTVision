# OCTVision test results

Held-out OCT test split from Kermany et al. (Mendeley, version 3, `ZhangLabData.zip`), 1000 images. Same preprocessing as the app. Re-run with the **Evaluate** workflow.

**Accuracy: 987/1000 = 98.7%**

| Class | Images | Precision | Recall |
| --- | --- | --- | --- |
| CNV | 250 | 0.961 | 0.988 |
| DME | 250 | 0.988 | 1.000 |
| DRUSEN | 250 | 1.000 | 0.960 |
| NORMAL | 250 | 1.000 | 1.000 |

Confusion matrix (rows = true class, columns = predicted):

| | CNV | DME | DRUSEN | NORMAL |
| --- | --- | --- | --- | --- |
| CNV | 247 | 3 | 0 | 0 |
| DME | 0 | 250 | 0 | 0 |
| DRUSEN | 10 | 0 | 240 | 0 |
| NORMAL | 0 | 0 | 0 | 250 |

The OCT-or-not gate refused 38 of 1000 real test scans.

These scans come from the public dataset's own test split, kept apart from its training images by patient. The team trained on that dataset's training split, but the exact training run can't be re-checked now, so treat this as the dataset's standard benchmark, not a clinical validation.
