# Do-an-HUST — Hệ thống luyện thi IELTS tích hợp AI

Monorepo đồ án xây dựng nền tảng luyện thi IELTS 4 kỹ năng (Listening, Reading, Writing, Speaking), học từ vựng Flashcard 3D, Từ điển AI và giám sát mức độ tập trung / hài lòng học tập.

## Cấu trúc thư mục

```text
Do-an-HUST/
├── .gitignore
├── .env.example
├── docker-compose.yml       # PostgreSQL 16 (và template compose cho các dịch vụ)
├── docker-compose.ai.yml    # Override bật Engagement AI Service (cổng 8001)
├── start-all.ps1            # Script khởi chạy toàn bộ hệ thống trên Windows
├── README.md
├── backend/                 # Spring Boot 4.1.2 (Java 21) REST API + PostgreSQL + Flyway
├── frontend/                # React 19 + TypeScript + Vite 6 + Tailwind CSS
├── ai/                      # 2 FastAPI microservices: Whisper ASR (8000) & Engagement AI (8001)
├── ai-sdk/                  # Client-side MediaPipe Face Landmarker & Attention Scoring SDK
├── data/                    # Dữ liệu mẫu & script tiền xử lý
└── docs/                    # Tài liệu đặc tả API, kiểm thử DB và mô-đun AI
```

## Bản đồ cổng dịch vụ (Local Dev)

| Dịch vụ | Cổng | Đường dẫn mặc định |
| :--- | :---: | :--- |
| PostgreSQL 16 | `5432` | `jdbc:postgresql://127.0.0.1:5432/ielts_db` |
| Backend REST API (Spring Boot) | `8080` | `http://localhost:8080/api/v1` |
| Whisper ASR Speaking (FastAPI) | `8000` | `http://127.0.0.1:8000/transcribe` |
| Engagement & Satisfaction AI (FastAPI) | `8001` | `http://127.0.0.1:8001/v1/satisfaction` |
| Frontend Web App (Vite) | `5173` | `http://localhost:5173` |

## Hướng dẫn chạy nhanh (Windows)

```powershell
# Khởi động Docker/PostgreSQL, Backend (8080), Engagement AI (8001), Whisper ASR (8000 nếu đã cài) và Frontend (5173)
.\start-all.ps1
```

## Hướng dẫn chạy từng thành phần thủ công

### 1. Biến môi trường & Database

```bash
cp .env.example .env
docker compose up -d postgres
```

### 2. Backend (`backend/`)

```powershell
cd backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

> Profile `dev` tự động chạy Flyway migrations (`V1`–`V5`) và seed tài khoản mẫu (`student@ielts.local`, `teacher@ielts.local`, `admin@ielts.local`, mật khẩu `password`). Profile `prod` không nạp `db/seed` và bắt buộc cung cấp `JWT_SECRET`, `AI_WEBHOOK_API_KEY`, `CORS_ALLOWED_ORIGINS`.

### 3. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Ứng dụng chạy tại `http://localhost:5173` và proxy `/api` sang `http://localhost:8080`. Đặt `VITE_USE_MOCK=false` trong `frontend/.env` để kết nối Backend thật.

### 4. AI Services (`ai/`)

Xem hướng dẫn chi tiết cho cả Whisper ASR (8000) và Engagement AI (8001) trong [ai/README.md](./ai/README.md).
