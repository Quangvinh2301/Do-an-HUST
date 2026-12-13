# AI Services (`ai/`)

Thư mục `ai/` chứa **2 microservice FastAPI độc lập** cùng script huấn luyện và đánh giá mô hình cho nền tảng luyện thi IELTS:

| Dịch vụ | Entrypoint | Cổng mặc định | Mục đích |
| :--- | :--- | :---: | :--- |
| **Whisper ASR (Speaking)** | `ai/asr_service/app.py` | `8000` | Nhận file ghi âm (`POST /transcribe`), tách transcript và chỉ số tốc độ nói / khoảng lặng cho bài thi IELTS Speaking |
| **Engagement & Satisfaction AI** | `ai/app/main.py` | `8001` | Phân tích sắc thái nhận xét tiếng Việt (PhoBERT / fallback lexicon) và tính chỉ số hài lòng đa phương thức `Sindex` (`POST /v1/satisfaction`) |

## 1. Chạy Engagement & Satisfaction AI (Cổng 8001)

```powershell
cd ai
copy .env.example .env
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8001
```

- Health check: `GET http://127.0.0.1:8001/health`
- Swagger UI: `http://127.0.0.1:8001/docs`
- Tự động nạp cấu hình từ `ai/.env` (`SENTIMENT_BACKEND`, `MODEL_DIR`, `CORS_ORIGINS`, `API_KEY`). Nếu chưa có weights PhoBERT cục bộ trong `ai/models/phobert-uit-vsfc`, service tự động chuyển về `lexicon-fallback` mà không gọi mạng ngoài.

## 2. Chạy Whisper ASR Speaking (Cổng 8000)

```powershell
cd ai\asr_service
python -m pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8000
```

- Health check: `GET http://127.0.0.1:8000/health`
- Transcribe: `POST http://127.0.0.1:8000/transcribe` (multipart field `audio`; hỗ trợ header `X-API-Key` nếu cấu hình `ASR_API_KEY`).

## 3. Chạy kiểm thử tự động

```powershell
cd ai
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```
