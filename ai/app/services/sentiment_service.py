import time
import logging
from typing import Dict, Any, List
from app.config import settings

logger = logging.getLogger(__name__)

ASPECT_KEYWORDS = {
    "TỐC ĐỘ GIẢNG / ĐỌC": {
        "positive": ["tốc độ vừa", "vừa phải", "dễ nghe", "chậm rãi", "rõ từng từ"],
        "negative": ["hơi nhanh", "quá nhanh", "nói nhanh", "nhanh quá", "không kịp nghe", "hơi chậm", "buồn ngủ"],
    },
    "NỘI DUNG / GIẢI THÍCH": {
        "positive": ["dễ hiểu", "rõ ràng", "chi tiết", "hay", "hữu ích", "bổ ích", "sát đề", "trọng tâm"],
        "negative": ["khó hiểu", "lan man", "sơ sài", "khó quá", "chưa rõ", "rối", "nhàm chán", "chán"],
    },
    "ÂM THANH / HỆ THNG": {
        "positive": ["âm thanh tốt", "rõ nét", "mượt", "ổn định", "giao diện đẹp"],
        "negative": ["rè", "nhỏ quá", "lag", "giật", "lỗi", "khó nhìn", "mờ"],
    },
    "BÀI TẬP / ĐỀ LUYỆN": {
        "positive": ["bài tập hay", "đa dạng", "vừa sức", "giải thích đáp án tốt"],
        "negative": ["ít bài tập", "đáp án sai", "thiếu giải thích", "quá dài"],
    },
}

POSITIVE_LEXICON = [
    "hay", "tốt", "dễ hiểu", "rõ ràng", "hữu ích", "tuyệt", "thích", "ổn",
    "chi tiết", "nhiệt tình", "hài lòng", "good", "great", "helpful", "clear", "useful"
]
NEGATIVE_LEXICON = [
    "chán", "khó hiểu", "nhanh quá", "hơi nhanh", "lỗi", "lag", "tệ", "kém",
    "mệt", "buồn ngủ", "lan man", "khó quá", "không hiểu", "bad", "boring", "fast", "confusing"
]


def extract_aspects(text: str) -> List[Dict[str, str]]:
    text_lower = text.lower()
    detected = []
    for aspect_name, groups in ASPECT_KEYWORDS.items():
        matched = False
        for kw in groups["negative"]:
            if kw in text_lower:
                detected.append({"aspect": aspect_name, "sentiment": "NEGATIVE", "matched_keyword": kw})
                matched = True
                break
        if not matched:
            for kw in groups["positive"]:
                if kw in text_lower:
                    detected.append({"aspect": aspect_name, "sentiment": "POSITIVE", "matched_keyword": kw})
                    break
    return detected


class VietnameseSentimentAnalyzer:
    def __init__(self):
        self.tokenizer = None
        self.model = None
        self.model_loaded = False
        self.model_name = "lexicon-aspect-hybrid-fallback"

    def load_model(self):
        if not settings.ENABLE_TRANSFORMER_MODEL:
            logger.info("Transformer model disabled via config; using lightweight hybrid analyzer.")
            return

        try:
            from transformers import AutoTokenizer, AutoModelForSequenceClassification
            import torch

            logger.info(f"Loading PhoBERT model: {settings.PHOBERT_MODEL_NAME}...")
            self.tokenizer = AutoTokenizer.from_pretrained(settings.PHOBERT_MODEL_NAME)
            self.model = AutoModelForSequenceClassification.from_pretrained(settings.PHOBERT_MODEL_NAME)
            self.model.eval()
            self.model_loaded = True
            self.model_name = settings.PHOBERT_MODEL_NAME
            logger.info("PhoBERT sentiment model loaded successfully.")
        except Exception as exc:
            logger.warning(f"Could not load PhoBERT weights ({exc}). Falling back to Lexicon-Aspect Hybrid.")
            self.model_loaded = False
            self.model_name = "lexicon-aspect-hybrid-fallback"

    def _fallback_predict(self, text: str) -> Dict[str, Any]:
        text_lower = text.lower().strip()
        pos_hits = sum(1 for w in POSITIVE_LEXICON if w in text_lower)
        neg_hits = sum(1 for w in NEGATIVE_LEXICON if w in text_lower)

        if pos_hits > neg_hits:
            label = "POSITIVE"
            conf = min(0.95, 0.70 + 0.08 * (pos_hits - neg_hits))
            e_text = round(0.75 + 0.25 * ((conf - 0.70) / 0.25), 4)
        elif neg_hits > pos_hits:
            label = "NEGATIVE"
            conf = min(0.95, 0.70 + 0.08 * (neg_hits - pos_hits))
            e_text = round(0.25 - 0.25 * ((conf - 0.70) / 0.25), 4)
        else:
            label = "NEUTRAL"
            conf = 0.72
            e_text = 0.50

        return {
            "sentiment_label": label,
            "confidence": round(conf, 4),
            "e_text_score": round(max(0.0, min(1.0, e_text)), 4),
        }

    def analyze(self, text: str) -> Dict[str, Any]:
        start_t = time.perf_counter()
        cleaned = (text or "").strip()

        if not cleaned:
            return {
                "sentiment_label": "NEUTRAL",
                "confidence": 1.0,
                "e_text_score": 0.5,
                "model_used": "empty-input-default",
                "latency_ms": 0.1,
                "detected_aspects": [],
            }

        aspects = extract_aspects(cleaned)

        if self.model_loaded and self.tokenizer is not None and self.model is not None:
            import torch

            inputs = self.tokenizer(cleaned, return_tensors="pt", truncation=True, max_length=256)
            with torch.no_grad():
                outputs = self.model(**inputs)
                probs = torch.softmax(outputs.logits, dim=-1).squeeze().tolist()

            p_neg, p_pos, p_neu = probs[0], probs[1], probs[2]
            label_map = {"NEGATIVE": p_neg, "POSITIVE": p_pos, "NEUTRAL": p_neu}
            best_label = max(label_map, key=label_map.get)
            confidence = float(label_map[best_label])
            e_text = float(p_pos * 1.0 + p_neu * 0.5 + p_neg * 0.0)
            result = {
                "sentiment_label": best_label,
                "confidence": round(confidence, 4),
                "e_text_score": round(e_text, 4),
            }
        else:
            result = self._fallback_predict(cleaned)

        latency_ms = round((time.perf_counter() - start_t) * 1000.0, 2)
        return {
            **result,
            "model_used": self.model_name,
            "latency_ms": latency_ms,
            "detected_aspects": aspects,
        }


sentiment_analyzer = VietnameseSentimentAnalyzer()
