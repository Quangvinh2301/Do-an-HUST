"""
Nạp bộ dữ liệu UIT-VSFC (Vietnamese Students' Feedback Corpus, Nguyen et al., KSE 2018).
~16.000 câu phản hồi của sinh viên, nhãn sắc thái: 0 = tiêu cực, 1 = trung tính, 2 = tích cực.

Hai cách nạp:
  1) Thư mục tải từ trang chính thức của UIT-NLP, cấu trúc:
       <data_dir>/train/sents.txt, sentiments.txt
       <data_dir>/dev/sents.txt,   sentiments.txt
       <data_dir>/test/sents.txt,  sentiments.txt
  2) Hugging Face Hub: "uitnlp/vietnamese_students_feedback" (cần internet).
"""
from __future__ import annotations

import os
from dataclasses import dataclass

SPLITS = {"train": "train", "validation": "dev", "test": "test"}


@dataclass
class Split:
    texts: list[str]
    labels: list[int]


def _read_lines(path: str) -> list[str]:
    with open(path, encoding="utf-8") as f:
        return [line.rstrip("\n") for line in f]


def load_local(data_dir: str) -> dict[str, Split]:
    out = {}
    for split, folder in SPLITS.items():
        d = os.path.join(data_dir, folder)
        texts = _read_lines(os.path.join(d, "sents.txt"))
        labels = [int(x) for x in _read_lines(os.path.join(d, "sentiments.txt")) if x.strip() != ""]
        if len(texts) != len(labels):
            raise ValueError(f"{d}: số câu ({len(texts)}) khác số nhãn ({len(labels)})")
        out[split] = Split(texts, labels)
    return out


def load_hf(name: str = "uitnlp/vietnamese_students_feedback") -> dict[str, Split]:
    from datasets import load_dataset

    ds = load_dataset(name, trust_remote_code=True)
    out = {}
    for split in SPLITS:
        d = ds[split]
        cols = d.column_names
        tcol = "sentence" if "sentence" in cols else "text"
        lcol = "sentiment" if "sentiment" in cols else "label"
        out[split] = Split(list(d[tcol]), [int(x) for x in d[lcol]])
    return out


def load_uit_vsfc(data_dir: str | None = None, hf_name: str = "uitnlp/vietnamese_students_feedback") -> dict[str, Split]:
    if data_dir:
        return load_local(data_dir)
    return load_hf(hf_name)


def describe(data: dict[str, Split]) -> dict:
    from collections import Counter

    return {k: {"n": len(v.labels), "label_counts": dict(sorted(Counter(v.labels).items()))} for k, v in data.items()}
