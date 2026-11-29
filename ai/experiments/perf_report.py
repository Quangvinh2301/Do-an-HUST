"""
Tổng hợp hiệu năng xử lý khung hình trên trình duyệt (chỉ tiêu: ≥ 15 FPS trên laptop phổ thông).

    python -m experiments.perf_report --perf results/perf_P01.csv [results/perf_*.csv] --out results/perf_summary.json

Hai đại lượng được báo cáo:
  - fps (thực tế): số khung xử lý mỗi giây theo cấu hình targetFps (mặc định 10 để tiết kiệm CPU)
  - capacity_fps: năng lực xử lý tối đa = 1000 / độ trễ suy luận trung bình của MediaPipe.
    Chỉ tiêu ≥ 15 FPS nên đánh giá bằng capacity_fps, hoặc chạy demo với targetFps = 30
    để đo FPS thực tế tối đa.
CPU/RAM hệ thống: đo song song bằng Task Manager / `top` (trình duyệt không cho JS đọc CPU).
"""
from __future__ import annotations

import argparse
import json
import os

import numpy as np
import pandas as pd


def summarize(df: pd.DataFrame, target_fps: float = 15.0) -> dict:
    df = df[df["fps"] > 0]
    q = lambda s, p: float(np.percentile(s.dropna(), p)) if s.notna().any() else None  # noqa: E731
    heap = df["heapMB"] if "heapMB" in df.columns else pd.Series(dtype=float)
    out = {
        "seconds": int(len(df)),
        "fps": {"mean": float(df["fps"].mean()), "median": q(df["fps"], 50), "p5": q(df["fps"], 5)},
        "latency_ms": {"mean": float(df["latencyMs"].mean()), "p95_of_p95": q(df["latencyP95"], 95)},
        "capacity_fps": {"median": q(df["capacityFps"], 50), "p5": q(df["capacityFps"], 5)},
        "heap_mb": {"mean": float(heap.mean()) if heap.notna().any() else None, "max": float(heap.max()) if heap.notna().any() else None},
    }
    out["meets_target"] = {
        "capacity_fps_median_ge_target": bool(out["capacity_fps"]["median"] is not None and out["capacity_fps"]["median"] >= target_fps),
        "actual_fps_median_ge_target": bool(out["fps"]["median"] is not None and out["fps"]["median"] >= target_fps),
    }
    return out


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--perf", nargs="+", required=True)
    ap.add_argument("--target-fps", type=float, default=15)
    ap.add_argument("--out", default="results/perf_summary.json")
    a = ap.parse_args(argv)
    per_file = {}
    all_df = []
    for p in a.perf:
        df = pd.read_csv(p)
        per_file[os.path.basename(p)] = summarize(df, a.target_fps)
        all_df.append(df)
    result = {"overall": summarize(pd.concat(all_df), a.target_fps), "per_file": per_file}
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(json.dumps(result["overall"], ensure_ascii=False, indent=2))
    return result


if __name__ == "__main__":
    main()
