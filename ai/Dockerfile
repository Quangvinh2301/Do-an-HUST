FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 \
    SENTIMENT_BACKEND=auto MODEL_DIR=/models/phobert-uit-vsfc SEGMENTER=auto

# WITH_TORCH=0 → image nhẹ (~600 MB), chỉ phục vụ bằng ONNX (model.onnx) hoặc lexicon dự phòng
ARG WITH_TORCH=1

WORKDIR /app
COPY requirements.txt .
RUN if [ "$WITH_TORCH" = "1" ]; then pip install torch==2.3.1 --index-url https://download.pytorch.org/whl/cpu; fi \
 && pip install -r requirements.txt

COPY app ./app

RUN useradd -m appuser
USER appuser

EXPOSE 8001
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8001/health', timeout=3)"
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001", "--workers", "1"]
