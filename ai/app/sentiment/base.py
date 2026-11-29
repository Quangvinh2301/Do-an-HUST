from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol, Sequence

# Thứ tự nhãn theo UIT-VSFC: 0 = tiêu cực, 1 = trung tính, 2 = tích cực
LABELS = ("negative", "neutral", "positive")


@dataclass
class SentimentResult:
    label: str
    probs: dict[str, float]

    @property
    def etext(self) -> float:
        return self.probs["positive"] + 0.5 * self.probs["neutral"]

    def to_dict(self) -> dict:
        return {"label": self.label, "probs": self.probs, "etext": round(self.etext, 4)}


class SentimentAnalyzer(Protocol):
    name: str

    def predict(self, texts: Sequence[str]) -> list[SentimentResult]: ...


def result_from_probs(p: Sequence[float]) -> SentimentResult:
    probs = {LABELS[i]: float(p[i]) for i in range(3)}
    label = max(probs, key=probs.get)  # type: ignore[arg-type]
    return SentimentResult(label=label, probs={k: round(v, 6) for k, v in probs.items()})
