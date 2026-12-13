"""
Đo thời gian phản hồi API (chỉ tiêu: ≤ 2 giây). Chỉ dùng thư viện chuẩn.

    python -m experiments.benchmark_api --url http://localhost:8000 -n 200 -c 4
    # hoặc đo qua Spring Boot (end-to-end gồm lưu CSDL), cần JWT và sessionId có sẵn:
    python -m experiments.benchmark_api --spring http://localhost:8080 --token <JWT> --session 12 -n 50
"""
from __future__ import annotations

import argparse
import json
import random
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

COMMENTS = [
    "Thầy giảng rất dễ hiểu, nhiều ví dụ thực tế",
    "Bài giảng hơi nhanh, phần listening khó theo dõi",
    "Âm thanh video bị rè, khó nghe",
    "Nội dung bình thường",
    "Cảm ơn cô, bài học bổ ích cho phần Writing Task 2",
    "Slide chữ nhỏ quá, nhìn không rõ",
    "Rất thích cách giải thích từ vựng theo chủ đề",
    "Phần cuối lan man, hơi nhàm chán",
]


def make_body(i: int) -> dict:
    return {
        "session_id": f"bench-{i}",
        "stars": random.randint(1, 5),
        "comment": random.choice(COMMENTS),
        "expression_windows": [
            {"valence_mean": round(random.uniform(0.3, 0.8), 3), "frames": 100, "face_present_ratio": 0.95} for _ in range(random.randint(6, 60))
        ],
    }


def call(url: str, body: dict, headers: dict) -> tuple[float, int]:
    data = json.dumps(body).encode()
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json", **headers}, method="POST")
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            r.read()
            code = r.status
    except urllib.error.HTTPError as e:
        code = e.code
    return (time.perf_counter() - t0) * 1000, code


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://localhost:8001")
    ap.add_argument("--api-key", default=None)
    ap.add_argument("--spring", help="URL Spring Boot (đo end-to-end /feedback)")
    ap.add_argument("--token", default=None)
    ap.add_argument("--session", type=str, default=None)
    ap.add_argument("-n", type=int, default=100)
    ap.add_argument("-c", type=int, default=1, help="số request song song")
    ap.add_argument("--out", default="results/api_latency.json")
    a = ap.parse_args(argv)

    if a.spring:
        url = f"{a.spring.rstrip('/')}/api/v1/sessions/{a.session}/feedback"
        headers = {"Authorization": f"Bearer {a.token}"} if a.token else {}
        bodies = [{"stars": random.randint(1, 5), "comment": random.choice(COMMENTS)} for _ in range(a.n)]
    else:
        url = f"{a.url.rstrip('/')}/v1/satisfaction"
        headers = {"X-API-Key": a.api_key} if a.api_key else {}
        bodies = [make_body(i) for i in range(a.n)]

    call(url, bodies[0], headers)  # khởi động
    with ThreadPoolExecutor(max_workers=a.c) as ex:
        res = list(ex.map(lambda b: call(url, b, headers), bodies))
    lat = sorted(r[0] for r in res)
    ok = sum(1 for r in res if 200 <= r[1] < 300)
    pct = lambda p: lat[min(len(lat) - 1, int(p / 100 * len(lat)))]  # noqa: E731
    out = {
        "url": url,
        "n": a.n,
        "concurrency": a.c,
        "success": ok,
        "latency_ms": {"mean": sum(lat) / len(lat), "p50": pct(50), "p95": pct(95), "p99": pct(99), "max": lat[-1]},
        "meets_target_2s_p95": pct(95) <= 2000,
    }
    import os

    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)
    print(json.dumps(out, indent=2))


if __name__ == "__main__":
    main()
