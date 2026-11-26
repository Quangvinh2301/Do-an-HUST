import csv
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../ai-service")))
from app.services.attention_engine import compute_attention_score

LABELS = ["HIGH_FOCUS", "REDUCED_FOCUS", "DISTRACTED_OR_ABSENT"]


def compute_classification_metrics(y_true, y_pred, labels):
    metrics = {}
    correct = sum(1 for t, p in zip(y_true, y_pred) if t == p)
    accuracy = correct / len(y_true) if y_true else 0.0

    for lbl in labels:
        tp = sum(1 for t, p in zip(y_true, y_pred) if t == lbl and p == lbl)
        fp = sum(1 for t, p in zip(y_true, y_pred) if t != lbl and p == lbl)
        fn = sum(1 for t, p in zip(y_true, y_pred) if t == lbl and p != lbl)

        prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        rec = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
        metrics[lbl] = {
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "support": sum(1 for t in y_true if t == lbl),
        }

    macro_f1 = round(sum(metrics[l]["f1_score"] for l in labels) / len(labels), 4)
    return {
        "total_samples": len(y_true),
        "accuracy": round(accuracy, 4),
        "macro_f1": macro_f1,
        "per_class": metrics,
    }


def main():
    csv_path = os.path.join(os.path.dirname(__file__), "data/sample_attention_ground_truth.csv")
    y_true, y_pred = [], []

    with open(csv_path, mode="r", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            _, pred_label = compute_attention_score(
                pose_score=float(row["pose_score"]),
                eye_score=float(row["eye_score"]),
                behavior_score=float(row["behavior_score"]),
            )
            y_true.append(row["ground_truth_label"])
            y_pred.append(pred_label)

    report = compute_classification_metrics(y_true, y_pred, LABELS)
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
