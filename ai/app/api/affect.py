import os
import csv
import joblib
import numpy as np
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict

router = APIRouter(prefix="/affect", tags=["Learner Affective Recognition"])

ARTIFACT_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "artifacts", "affect_classifier.joblib"))
REAL_CSV_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "training", "real_webcam_samples.csv"))

AFFECT_META = {
    "ENGAGED":  {"label_vi": "Tập trung / Bình thường", "valence": 0.78, "action": "Duy trì nhịp độ bài học hiện tại"},
    "HAPPY":    {"label_vi": "Vui vẻ / Hứng thú",       "valence": 0.94, "action": "Ghi nhận tín hiệu tích cực cho nội dung bài giảng"},
    "BORED":    {"label_vi": "Chán nản / Lơ đãng",      "valence": 0.30, "action": "Đề xuất chuyển sang bài luyện ngắn có tương tác"},
    "DROWSY":   {"label_vi": "Buồn ngủ / Mệt mỏi",     "valence": 0.22, "action": "Gợi ý nghỉ giải lao 1 phút hoặc bật âm thanh cảnh báo"},
    "CONFUSED": {"label_vi": "Bối rối / Căng thẳng",   "valence": 0.42, "action": "Hiển thị gợi ý từ vựng và giải thích ngữ pháp"},
    "ANGRY":    {"label_vi": "Cáu giận / Khó chịu",     "valence": 0.18, "action": "Giảm độ khó câu hỏi và gợi ý hỗ trợ giảng viên"},
}

_bundle = None
def get_model_bundle():
    global _bundle
    if _bundle is None and os.path.exists(ARTIFACT_PATH):
        _bundle = joblib.load(ARTIFACT_PATH)
    return _bundle

class AffectPredictRequest(BaseModel):
    ear: float = 0.28
    abs_yaw: float = 4.0
    pitch: float = 0.0
    eye_blink: float = 0.1
    eye_squint: float = 0.1
    eye_look_away: float = 0.05
    jaw_open: float = 0.05
    brow_down: float = 0.08
    brow_inner_up: float = 0.08
    mouth_smile: float = 0.1
    mouth_frown: float = 0.05
    mouth_press: float = 0.08
    nose_sneer: float = 0.04
    cheek_squint: float = 0.08

class CollectSamplesRequest(BaseModel):
    label: str = Field(..., description="ENGAGED | HAPPY | BORED | DROWSY | CONFUSED | ANGRY")
    samples: List[Dict[str, float]]

@router.post("/predict")
def predict_affect(req: AffectPredictRequest):
    bundle = get_model_bundle()
    if bundle is None:
        raise HTTPException(status_code=503, detail="Mô hình affect_classifier.joblib chưa được huấn luyện.")
    feats = np.array([[getattr(req, k) for k in bundle["features"]]])
    probs = bundle["model"].predict_proba(feats)[0]
    classes = bundle["classes"]
    best_idx = int(np.argmax(probs))
    state = classes[best_idx]
    meta = AFFECT_META[state]
    return {
        "affect_state": state,
        "label_vi": meta["label_vi"],
        "confidence": round(float(probs[best_idx]), 4),
        "emotion_valence": meta["valence"],
        "recommended_action": meta["action"],
        "probabilities": {classes[i]: round(float(probs[i]), 4) for i in range(len(classes))}
    }

@router.post("/collect-sample")
def collect_sample(req: CollectSamplesRequest):
    lbl = req.label.strip().upper()
    if lbl not in AFFECT_META:
        raise HTTPException(status_code=400, detail="Nhãn cảm xúc không hợp lệ.")
    feat_names = [
        "ear", "abs_yaw", "pitch", "eye_blink", "eye_squint",
        "eye_look_away", "jaw_open", "brow_down", "brow_inner_up",
        "mouth_smile", "mouth_frown", "mouth_press", "nose_sneer", "cheek_squint"
    ]
    file_exists = os.path.exists(REAL_CSV_PATH)
    with open(REAL_CSV_PATH, "a", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["label"] + feat_names)
        if not file_exists:
            writer.writeheader()
        for s in req.samples:
            row = {"label": lbl}
            for k in feat_names:
                row[k] = round(float(s.get(k, 0.0)), 4)
            writer.writerow(row)
    return {"status": "saved", "label": lbl, "added_count": len(req.samples)}

@router.post("/retrain")
def retrain_model():
    global _bundle
    from training.train_affect_model import train_and_evaluate
    summary = train_and_evaluate()
    _bundle = joblib.load(ARTIFACT_PATH)
    return {"status": "retrained", "summary": summary}
