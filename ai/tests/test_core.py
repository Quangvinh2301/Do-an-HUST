"""Chạy: cd ai-service && python -m pytest -q"""
import json

import numpy as np
import pandas as pd
import pytest

from app.satisfaction import aggregate_expression, compute_sindex, etext_from_probs, level_of
from app.sentiment.lexicon import LexiconAnalyzer
from app.sentiment.preprocess import normalize


# ---------------- Sindex ----------------
def test_sindex_formula():
    r = compute_sindex(0.6, 0.9, 4)
    assert r["sindex"] == pytest.approx(100 * (0.3 * 0.6 + 0.4 * 0.9 + 0.3 * 0.8), abs=0.01)
    assert r["level"] == "SATISFIED"
    assert sum(r["weights_used"].values()) == pytest.approx(1)


def test_sindex_missing_modalities_renormalized():
    r = compute_sindex(None, 1.0, 5)
    assert r["sindex"] == 100
    assert r["weights_used"] == {"text": pytest.approx(0.4 / 0.7, abs=1e-4), "stars": pytest.approx(0.3 / 0.7, abs=1e-4)}
    assert compute_sindex(None, None, None) is None
    assert compute_sindex(None, None, 1)["level"] == "UNSATISFIED"


def test_levels():
    assert level_of(70) == "SATISFIED" and level_of(69.9) == "NEUTRAL" and level_of(39.9) == "UNSATISFIED"


def test_etext():
    assert etext_from_probs({"negative": 0.2, "neutral": 0.4, "positive": 0.4}) == pytest.approx(0.6)


def test_aggregate_expression_weighted_by_face_frames():
    agg = aggregate_expression(
        [
            {"valence_mean": 0.8, "frames": 100, "face_present_ratio": 1.0, "expression": {"positive": 0.5, "neutral": 0.5}},
            {"valence_mean": 0.4, "frames": 100, "face_present_ratio": 0.5, "expression": {"neutral": 1.0}},
            {"valence_mean": None, "frames": 100, "face_present_ratio": 0},
        ]
    )
    assert agg["eface"] == pytest.approx((0.8 * 100 + 0.4 * 50) / 150)
    assert agg["windows"] == 2
    assert agg["distribution"]["positive"] == pytest.approx(50 / 150)
    assert aggregate_expression([]) is None


# ---------------- Tiền xử lý & lexicon ----------------
def test_normalize_teencode_and_repeats():
    assert normalize("Ko hiểu j hếtttt 👍") == "không hiểu gì hết tốt"
    assert normalize("GV dạy dc") == "giảng viên dạy được"


@pytest.mark.parametrize(
    "text,label",
    [
        ("Thầy giảng rất dễ hiểu, cảm ơn thầy", "positive"),
        ("bài giảng nhàm chán quá", "negative"),
        ("ko hiểu gì hết", "negative"),
        ("video bình thường", "neutral"),
        ("không khó hiểu lắm", "positive"),
        ("Âm thanh bị rè, khó nghe", "negative"),
    ],
)
def test_lexicon_fallback(text, label):
    r = LexiconAnalyzer().predict([text])[0]
    assert r.label == label
    assert sum(r.probs.values()) == pytest.approx(1, abs=1e-4)


# ---------------- Đánh giá tập trung ----------------
def _fake_windows(path, rng):
    rows = []
    scen = [("nhin_thang", "HIGH", 92), ("quay_ngang", "DISTRACTED", 30), ("ghi_chep", "REDUCED", 62), ("chuyen_tab", "DISTRACTED", 3)]
    i = 0
    for s, lab, mu in scen:
        for _ in range(4):
            rows.append({"participant": "P01", "index": i, "ascore": float(np.clip(rng.normal(mu, 6), 0, 100)), "label": lab, "scenario": s, "quizActive": False, "videoTimeStart": i * 10})
            i += 1
    pd.DataFrame(rows).to_csv(path, index=False)


def test_evaluate_attention_scripted(tmp_path):
    from experiments.evaluate_attention import main

    p = tmp_path / "w.csv"
    _fake_windows(p, np.random.default_rng(0))
    m = main(["--pred", str(p), "--out", str(tmp_path / "out"), "--skip-transition"])
    assert m["n_windows"] == 12  # bỏ 1 cửa sổ đầu mỗi bước (4 bước)
    assert m["three_class"]["accuracy"] > 0.9
    assert m["binary_distracted"]["f1"] > 0.9
    assert (tmp_path / "out" / "metrics.json").exists()
    assert len(json.loads((tmp_path / "out" / "metrics.json").read_text())["per_scenario"]) == 4


def test_evaluate_attention_manual_labels(tmp_path):
    from experiments.evaluate_attention import main

    pred = pd.DataFrame({"participant": ["vid1"] * 3, "index": [0, 1, 2], "ascore": [90, 20, 60], "videoTimeStart": [0.0, 10.0, 20.0]})
    pred.to_csv(tmp_path / "p.csv", index=False)
    pd.DataFrame({"video_id": ["vid1"] * 3, "segment": [0, 1, 2], "label": ["focused", "distracted", "partial"]}).to_csv(tmp_path / "l.csv", index=False)
    m = main(["--pred", str(tmp_path / "p.csv"), "--labels", str(tmp_path / "l.csv"), "--out", str(tmp_path / "o")])
    assert m["three_class"]["accuracy"] == 1.0


def test_perf_report(tmp_path):
    from experiments.perf_report import main

    pd.DataFrame({"t": range(5), "fps": [10] * 5, "latencyMs": [12.0] * 5, "latencyP95": [15.0] * 5, "capacityFps": [83.3] * 5, "heapMB": [40] * 5}).to_csv(tmp_path / "perf.csv", index=False)
    r = main(["--perf", str(tmp_path / "perf.csv"), "--out", str(tmp_path / "s.json")])
    assert r["overall"]["meets_target"]["capacity_fps_median_ge_target"] is True
    assert r["overall"]["meets_target"]["actual_fps_median_ge_target"] is False


# ---------------- API (bỏ qua nếu chưa cài fastapi/httpx) ----------------
def test_api_end_to_end(monkeypatch):
    pytest.importorskip("fastapi")
    pytest.importorskip("httpx")
    monkeypatch.setenv("SENTIMENT_BACKEND", "lexicon")
    from fastapi.testclient import TestClient

    from app.main import app

    with TestClient(app) as c:
        assert c.get("/health").json()["status"] == "ok"
        r = c.post("/v1/sentiment", json={"texts": ["giảng rất hay", "chán quá"]}).json()
        assert [x["label"] for x in r["results"]] == ["positive", "negative"]
        r = c.post(
            "/v1/satisfaction",
            json={"session_id": 1, "stars": 4, "comment": "dễ hiểu", "expression_windows": [{"valence_mean": 0.6, "frames": 100, "face_present_ratio": 1}]},
        )
        assert r.status_code == 200, r.text
        j = r.json()
        assert 0 <= j["sindex"] <= 100 and j["eface"] == pytest.approx(0.6)
        assert c.post("/v1/satisfaction", json={}).status_code == 422
