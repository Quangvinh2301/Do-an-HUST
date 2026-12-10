"""
ĐÁNH GIÁ ĐỘ CHÍNH XÁC NHẬN DIỆN TRẠNG THÁI TẬP TRUNG (chỉ tiêu: Accuracy / F1 ≥ 80%)

Đầu vào là các tệp CSV "Cửa sổ" xuất từ trang demo (nút Xuất → Cửa sổ CSV).

Cách A — kịch bản tự gán nhãn (webcam trực tiếp): CSV đã có cột `label` và `scenario`.
    python -m experiments.evaluate_attention --pred results/windows_P01.csv results/windows_P02.csv

Cách B — tập video ghi sẵn DA-02 gán nhãn thủ công theo từng đoạn 10 giây:
    labels.csv:  video_id,segment,label        (segment = 0,1,2… ứng với giây 0–10, 10–20…)
    Đặt "Mã người tham gia" trên demo = video_id khi phân tích từng video (cột participant).
    python -m experiments.evaluate_attention --pred results/*.csv --labels data/DA-02/labels.csv

Nhãn chấp nhận: HIGH/REDUCED/DISTRACTED, focused/partial/distracted, tap_trung/giam/mat_tap_trung, 2/1/0.

Đầu ra (--out): metrics.json, confusion_3class.csv, confusion_binary.csv, per_scenario.csv,
                threshold_sweep.csv, joined.csv (+ confusion.png nếu có matplotlib)
"""
from __future__ import annotations

import argparse
import json
import os
from typing import Iterable

import numpy as np
import pandas as pd

CLASSES = ["HIGH", "REDUCED", "DISTRACTED"]
VI = {"HIGH": "Tập trung cao", "REDUCED": "Giảm tập trung", "DISTRACTED": "Mất tập trung"}
ALIASES = {
    "high": "HIGH", "focused": "HIGH", "tap_trung": "HIGH", "tap trung": "HIGH", "tập trung cao": "HIGH", "2": "HIGH",
    "reduced": "REDUCED", "partial": "REDUCED", "giam": "REDUCED", "giảm tập trung": "REDUCED", "1": "REDUCED",
    "distracted": "DISTRACTED", "mat_tap_trung": "DISTRACTED", "mất tập trung": "DISTRACTED", "0": "DISTRACTED",
}


def norm_label(x) -> str | None:
    if pd.isna(x) or str(x).strip() == "":
        return None
    s = str(x).strip()
    return s.upper() if s.upper() in CLASSES else ALIASES.get(s.lower())


def level_from_score(score: float, high: float, low: float) -> str:
    return "HIGH" if score >= high else ("DISTRACTED" if score < low else "REDUCED")


def load_predictions(paths: Iterable[str]) -> pd.DataFrame:
    frames = []
    for p in paths:
        df = pd.read_csv(p)
        df["source_file"] = os.path.basename(p)
        if "participant" not in df.columns:
            df["participant"] = os.path.splitext(os.path.basename(p))[0]
        frames.append(df)
    if not frames:
        raise SystemExit("Không có tệp dự đoán")
    return pd.concat(frames, ignore_index=True)


def join_labels(pred: pd.DataFrame, labels_path: str) -> pd.DataFrame:
    lab = pd.read_csv(labels_path)
    if "segment" not in lab.columns and "start_sec" in lab.columns:
        lab["segment"] = (lab["start_sec"] // 10).astype(int)
    lab = lab.rename(columns={"label": "label_manual"})
    pred = pred.copy()
    pred["video_id"] = pred["participant"].astype(str)
    pred["segment"] = np.floor(pred["videoTimeStart"].astype(float) / 10 + 1e-6).astype(int)
    lab["video_id"] = lab["video_id"].astype(str)
    out = pred.merge(lab[["video_id", "segment", "label_manual"] + [c for c in ("scenario",) if c in lab.columns]], on=["video_id", "segment"], how="inner", suffixes=("", "_lab"))
    out["label"] = out["label_manual"]
    if "scenario_lab" in out.columns:
        out["scenario"] = out["scenario_lab"]
    return out


def drop_transitions(df: pd.DataFrame) -> pd.DataFrame:
    """Bỏ cửa sổ đầu tiên của mỗi lần chuyển kịch bản (thời gian phản ứng của người tham gia)."""
    keep = []
    for _, g in df.sort_values(["source_file", "index"]).groupby("source_file", sort=False):
        prev = None
        for idx, row in g.iterrows():
            key = row.get("scenario", row["label"])
            keep.append(idx if key == prev else None)
            prev = key
    return df.loc[[k for k in keep if k is not None]]


def binary(y: pd.Series) -> np.ndarray:
    return (y == "DISTRACTED").astype(int).to_numpy()


def evaluate(df: pd.DataFrame, high: float, low: float) -> dict:
    from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_recall_fscore_support

    y, yp = df["label"], df["pred"]
    p, r, f, s = precision_recall_fscore_support(y, yp, labels=CLASSES, zero_division=0)
    yb, ypb = binary(y), binary(yp)
    pb, rb, fb, _ = precision_recall_fscore_support(yb, ypb, average="binary", zero_division=0)
    m = {
        "n_windows": int(len(df)),
        "thresholds": {"high": high, "low": low},
        "three_class": {
            "accuracy": float(accuracy_score(y, yp)),
            "macro_f1": float(f1_score(y, yp, labels=CLASSES, average="macro", zero_division=0)),
            "weighted_f1": float(f1_score(y, yp, labels=CLASSES, average="weighted", zero_division=0)),
            "per_class": {c: {"precision": float(p[i]), "recall": float(r[i]), "f1": float(f[i]), "support": int(s[i])} for i, c in enumerate(CLASSES)},
            "confusion": confusion_matrix(y, yp, labels=CLASSES).tolist(),
        },
        "binary_distracted": {
            "accuracy": float(accuracy_score(yb, ypb)),
            "precision": float(pb),
            "recall": float(rb),
            "f1": float(fb),
            "confusion": confusion_matrix(yb, ypb, labels=[0, 1]).tolist(),
        },
    }
    m["meets_target_80"] = {
        "three_class_accuracy": m["three_class"]["accuracy"] >= 0.8,
        "binary_f1": m["binary_distracted"]["f1"] >= 0.8,
    }
    return m


def threshold_sweep(df: pd.DataFrame) -> pd.DataFrame:
    """Quét ngưỡng 'Mất tập trung' trên Ascore để hiệu chỉnh ngưỡng (tuần 10 của kế hoạch)."""
    from sklearn.metrics import f1_score

    yb = binary(df["label"])
    rows = []
    for t in range(10, 91, 2):
        ypb = (df["ascore"].to_numpy() < t).astype(int)
        rows.append({"low_threshold": t, "binary_f1": f1_score(yb, ypb, zero_division=0), "accuracy": float((yb == ypb).mean())})
    return pd.DataFrame(rows)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pred", nargs="+", required=True, help="CSV cửa sổ xuất từ demo")
    ap.add_argument("--labels", help="CSV nhãn thủ công (video_id, segment, label)")
    ap.add_argument("--out", default="results/attention_eval")
    ap.add_argument("--high", type=float, default=75)
    ap.add_argument("--low", type=float, default=40)
    ap.add_argument("--skip-transition", action="store_true", help="Bỏ cửa sổ đầu mỗi bước kịch bản")
    ap.add_argument("--exclude-quiz", action="store_true", help="Bỏ cửa sổ đang hiện Mini Quiz")
    args = ap.parse_args(argv)

    df = load_predictions(args.pred)
    if args.labels:
        df = join_labels(df, args.labels)
    df["label"] = df["label"].map(norm_label)
    df = df[df["label"].notna()].copy()
    if args.exclude_quiz and "quizActive" in df.columns:
        df = df[~df["quizActive"].astype(str).str.lower().eq("true")]
    if args.skip_transition:
        df = drop_transitions(df)
    if df.empty:
        raise SystemExit("Không có cửa sổ nào có nhãn — kiểm tra cột label hoặc tệp --labels")
    df["pred"] = [level_from_score(s, args.high, args.low) for s in df["ascore"].astype(float)]

    os.makedirs(args.out, exist_ok=True)
    metrics = evaluate(df, args.high, args.low)
    metrics["inputs"] = {"pred": args.pred, "labels": args.labels, "skip_transition": args.skip_transition}

    if "scenario" in df.columns and df["scenario"].notna().any():
        per = (
            df.assign(correct=(df["label"] == df["pred"]).astype(int))
            .groupby("scenario")
            .agg(n=("correct", "size"), accuracy=("correct", "mean"), mean_ascore=("ascore", "mean"), label=("label", "first"))
            .reset_index()
        )
        per.to_csv(os.path.join(args.out, "per_scenario.csv"), index=False)
        metrics["per_scenario"] = per.to_dict(orient="records")

    sweep = threshold_sweep(df)
    sweep.to_csv(os.path.join(args.out, "threshold_sweep.csv"), index=False)
    best = sweep.loc[sweep["binary_f1"].idxmax()]
    metrics["best_low_threshold"] = {"value": float(best["low_threshold"]), "binary_f1": float(best["binary_f1"])}

    pd.DataFrame(metrics["three_class"]["confusion"], index=CLASSES, columns=CLASSES).to_csv(os.path.join(args.out, "confusion_3class.csv"))
    pd.DataFrame(metrics["binary_distracted"]["confusion"], index=["not_distracted", "distracted"], columns=["not_distracted", "distracted"]).to_csv(
        os.path.join(args.out, "confusion_binary.csv")
    )
    df.to_csv(os.path.join(args.out, "joined.csv"), index=False)
    with open(os.path.join(args.out, "metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)

    try:
        import matplotlib

        matplotlib.use("Agg")
        import matplotlib.pyplot as plt

        cm = np.array(metrics["three_class"]["confusion"])
        fig, ax = plt.subplots(figsize=(4.8, 4))
        ax.imshow(cm, cmap="Blues")
        ax.set_xticks(range(3), [VI[c] for c in CLASSES], rotation=20)
        ax.set_yticks(range(3), [VI[c] for c in CLASSES])
        ax.set_xlabel("Dự đoán")
        ax.set_ylabel("Nhãn thật")
        for i in range(3):
            for j in range(3):
                ax.text(j, i, int(cm[i, j]), ha="center", va="center", color="white" if cm[i, j] > cm.max() / 2 else "black")
        ax.set_title(f"Accuracy {metrics['three_class']['accuracy']:.1%}")
        fig.tight_layout()
        fig.savefig(os.path.join(args.out, "confusion.png"), dpi=160)
    except Exception:
        pass

    print(json.dumps({k: metrics[k] for k in ("n_windows", "three_class", "binary_distracted", "best_low_threshold")}, ensure_ascii=False, indent=2))
    return metrics


if __name__ == "__main__":
    main()
