import os
import sys
import time
import json

os.environ["ENABLE_TRANSFORMER_MODEL"] = "false"
os.environ["DATABASE_URL"] = "sqlite:///./test_e2e_benchmark.db"

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../ai-service")))

from fastapi.testclient import TestClient
from app.main import app


def main():
    with TestClient(app) as client:
        r_start = client.post(
            "/api/v1/attention/session/start",
            json={
                "session_id": "sess_demo_hust_01",
                "user_id": "20220805P",
                "lesson_id": "ielts_reading_01",
                "lesson_type": "VIDEO_LECTURE",
                "camera_enabled": True,
            },
        )
        assert r_start.status_code == 200

        windows = [
            (0, 10, 0.95, 0.95, 1.0, "POSITIVE_ENGAGED", 0.85),
            (1, 20, 0.90, 0.92, 1.0, "NEUTRAL", 0.60),
            (2, 30, 0.05, 0.10, 1.0, "CONFUSED", 0.35),
            (3, 40, 0.10, 0.15, 1.0, "BORED_FRUSTRATED", 0.20),
            (4, 50, 0.00, 0.00, 0.0, "NEUTRAL", 0.50),
        ]

        latencies = []
        alert_triggered = False
        for w_idx, ts, pose, eye, beh, emo, val in windows:
            t0 = time.perf_counter()
            res = client.post(
                "/api/v1/attention/ingest",
                json={
                    "session_id": "sess_demo_hust_01",
                    "user_id": "20220805P",
                    "lesson_id": "ielts_reading_01",
                    "window_index": w_idx,
                    "video_timestamp_sec": ts,
                    "pose_score": pose,
                    "eye_score": eye,
                    "behavior_score": beh,
                    "dominant_emotion": emo,
                    "emotion_valence": val,
                },
            )
            latencies.append((time.perf_counter() - t0) * 1000.0)
            data = res.json()
            if data["should_trigger_intervention"]:
                alert_triggered = True
                print(f"[Cảnh báo kích hoạt tại cửa sổ {w_idx}]: {data['intervention_reason']}")

        assert alert_triggered

        r_sat = client.post(
            "/api/v1/satisfaction/compute",
            json={
                "session_id": "sess_demo_hust_01",
                "user_id": "20220805P",
                "lesson_id": "ielts_reading_01",
                "star_rating": 4,
                "feedback_text": "Bài giảng dễ hiểu, nhưng đoạn ví dụ nói hơi nhanh.",
                "camera_enabled": True,
            },
        )
        assert r_sat.status_code == 200
        print(json.dumps(r_sat.json(), indent=2, ensure_ascii=False))

    if os.path.exists("test_e2e_benchmark.db"):
        os.remove("test_e2e_benchmark.db")


if __name__ == "__main__":
    main()
