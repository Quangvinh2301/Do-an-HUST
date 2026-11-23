# AI Service (Python + FastAPI)

Dịch vụ AI hỗ trợ chấm bài Writing/Speaking, Speech-to-Text (STT) và phản hồi học tập cho hệ thống IELTS.

## Cấu trúc thư mục

```text
ai/
├── app/
│   ├── api/routes/    # Endpoint FastAPI
│   ├── core/          # Cấu hình, logging, security nội bộ
│   ├── prompts/       # Prompt templates cho LLM
│   ├── schemas/       # Pydantic request/response schemas
│   └── services/      # Logic xử lý AI/STT/LLM
├── models/            # Trọng số model local (đã ignore trong Git)
├── notebooks/         # Thử nghiệm Jupyter Notebook
├── tests/             # Unit & integration tests (pytest)
├── .env.example
└── requirements.txt
```

## Cài đặt & chạy local

```bash
cd ai
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
