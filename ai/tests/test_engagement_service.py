"""Automated tests for IELTS Engagement & Satisfaction AI microservice."""
from __future__ import annotations

import os
import types
import unittest
from unittest.mock import patch

from fastapi import HTTPException

# Force lexicon backend during tests to keep test suite fast and deterministic offline
os.environ["SENTIMENT_BACKEND"] = "lexicon"

from app import main as ai_main  # noqa: E402
from app.config import Settings  # noqa: E402
from app.satisfaction import aggregate_expression, compute_sindex  # noqa: E402
from app.schemas import ExpressionWindow, SatisfactionRequest, SentimentRequest  # noqa: E402
from app.sentiment import LexiconAnalyzer, _looks_like_hf_repo_id, load_analyzer  # noqa: E402


def _fake_request():
    app_state = types.SimpleNamespace(analyzer=LexiconAnalyzer())
    return types.SimpleNamespace(app=types.SimpleNamespace(state=app_state))


class TestSatisfactionMath(unittest.TestCase):
    def test_aggregate_expression_skips_zero_frame_windows(self):
        windows = [
            {"valence_mean": 0.1, "frames": 0, "face_present_ratio": 1.0},
            {"valence_mean": 0.2, "frames": 10, "face_present_ratio": 0.0},
            {"valence_mean": 0.8, "frames": 10, "face_present_ratio": 1.0},
        ]
        agg = aggregate_expression(windows)
        self.assertIsNotNone(agg)
        self.assertAlmostEqual(agg["eface"], 0.8, places=4)
        self.assertEqual(agg["windows"], 1)
        self.assertEqual(agg["face_frames"], 10)

    def test_aggregate_expression_all_zero_returns_none(self):
        self.assertIsNone(aggregate_expression([{"valence_mean": 0.5, "frames": 0}]))

    def test_compute_sindex_renormalizes_missing_modalities(self):
        res = compute_sindex(eface=None, etext=None, stars=5)
        self.assertIsNotNone(res)
        self.assertEqual(res["sindex"], 100.0)
        self.assertEqual(res["level"], "SATISFIED")


class TestModelDirDetection(unittest.TestCase):
    def test_local_default_model_dir_is_not_treated_as_hf_repo(self):
        self.assertFalse(_looks_like_hf_repo_id("models/phobert-uit-vsfc"))
        self.assertFalse(_looks_like_hf_repo_id("/models/phobert-uit-vsfc"))
        self.assertFalse(_looks_like_hf_repo_id("./models/phobert"))
        self.assertFalse(_looks_like_hf_repo_id("C:\\models\\phobert"))
        self.assertTrue(_looks_like_hf_repo_id("vinai/phobert-base-v2"))

    def test_auto_backend_falls_back_to_lexicon_without_network(self):
        settings = Settings(sentiment_backend="auto", model_dir="models/nonexistent-local-dir")
        analyzer = load_analyzer(settings)
        self.assertEqual(analyzer.name, "lexicon-fallback")


class TestEngagementEndpoints(unittest.TestCase):
    def test_health_sentiment_and_satisfaction_handlers(self):
        req = _fake_request()

        health = ai_main.health(req)
        self.assertEqual(health.status, "ok")
        self.assertEqual(health.sentiment_model, "lexicon-fallback")

        sent = ai_main.sentiment(SentimentRequest(texts=["Bài giảng rất hay và dễ hiểu"]), req)
        self.assertEqual(len(sent.results), 1)
        self.assertEqual(sent.results[0].label, "positive")

        body = SatisfactionRequest(
            session_id="sess-001",
            stars=5,
            comment="Bài giảng rất hay và dễ hiểu",
            expression_windows=[
                ExpressionWindow(valence_mean=0.0, frames=0, face_present_ratio=1.0),
                ExpressionWindow(valence_mean=0.85, frames=20, face_present_ratio=0.9),
            ],
        )
        out = ai_main.satisfaction(body, req)
        self.assertEqual(out.session_id, "sess-001")
        self.assertGreaterEqual(out.sindex, 70.0)
        self.assertEqual(out.level, "SATISFIED")
        self.assertAlmostEqual(out.eface, 0.85, places=4)

        with self.assertRaises(HTTPException) as ctx:
            ai_main.satisfaction(SatisfactionRequest(session_id="sess-empty"), req)
        self.assertEqual(ctx.exception.status_code, 422)

    def test_api_key_enforcement(self):
        patched_settings = Settings(sentiment_backend="lexicon", api_key="secret-test-key")
        with patch.object(ai_main, "settings", patched_settings):
            with self.assertRaises(HTTPException) as missing_ctx:
                ai_main.require_api_key(None)
            self.assertEqual(missing_ctx.exception.status_code, 401)

            with self.assertRaises(HTTPException) as wrong_ctx:
                ai_main.require_api_key("wrong")
            self.assertEqual(wrong_ctx.exception.status_code, 401)

            # Matching key must succeed without raising
            ai_main.require_api_key("secret-test-key")


if __name__ == "__main__":
    unittest.main()
