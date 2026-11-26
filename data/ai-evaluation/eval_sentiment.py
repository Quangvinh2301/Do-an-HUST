import csv
import json
import os
import sys

os.environ["ENABLE_TRANSFORMER_MODEL"] = "false"
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../ai-service")))

from app.services.sentiment_service import sentiment_analyzer
from eval_attention import compute_classification_metrics

LABELS = ["POSITIVE", "NEUTRAL", "NEGATIVE"]


def main():
    sentiment_analyzer.load_model()
    csv_path = os.path.join(os.path.dirname(__file__), "data/vietnamese_feedback_test.csv")
    y_true, y_pred, latencies = [], [], []

    with open(csv_path, mode="r", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            res = sentiment_analyzer.analyze(row["text"])
            y_true.append(row["ground_truth_sentiment"])
            y_pred.append(res["sentiment_label"])
            latencies.append(res["latency_ms"])

    report = compute_classification_metrics(y_true, y_pred, LABELS)
    report["model_used"] = sentiment_analyzer.model_name
    report["avg_latency_ms"] = round(sum(latencies) / len(latencies), 2) if latencies else 0.0
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
