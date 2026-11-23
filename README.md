# Do-an-HUST — Hệ thống luyện thi IELTS

Monorepo đồ án xây dựng nền tảng luyện thi IELTS (Listening, Reading, Writing, Speaking) tích hợp AI hỗ trợ chấm điểm và phản hồi.

## Cấu trúc thư mục

```text
Do-an-HUST/
├── .gitignore
├── .env.example
├── docker-compose.yml
├── README.md
├── backend/       # Spring Boot 4 (Java 21) REST API + PostgreSQL + Flyway
├── frontend/      # React + TypeScript + Vite
├── ai/            # Python + FastAPI AI service (chấm bài, STT, LLM...)
├── data/          # Dataset mẫu & script xử lý dữ liệu
└── docs/          # Tài liệu kiến trúc, ERD, đặc tả API, báo cáo
```

## Công nghệ sử dụng

- **Backend**: Spring Boot 4.1.2, Java 21, Spring Security, Spring Data JPA, PostgreSQL, Flyway, Maven.
- **Frontend**: React 19, TypeScript, Vite, React Router, Axios.
- **AI Service**: Python 3.11+, FastAPI, Uvicorn.
- **Hạ tầng phát triển**: Docker Compose (PostgreSQL 16).

## Hướng dẫn chạy local

### 1. Chuẩn bị biến môi trường & Database

```bash
cp .env.example .env
docker compose up -d postgres
```

### 2. Chạy Backend (`backend/`).

- Mở file `backend/pom.xml` trong IntelliJ IDEA (Reload Maven Project), hoặc chạy từ terminal:

```bash
cd backend
./mvnw spring-boot:run
```

> Lưu ý: Trong Windows PowerShell dùng `.\mvnw.cmd spring-boot:run`. Đảm bảo có migration đầu tiên trong `backend/src/main/resources/db/migration/` khi bật `hibernate.ddl-auto: validate`.

### 3. Chạy Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Ứng dụng chạy mặc định tại `http://localhost:5173` và proxy `/api` sang `http://localhost:8080`.

### 4. Chạy AI Service (`ai/`)

Xem hướng dẫn chi tiết trong [ai/README.md](./ai/README.md).
