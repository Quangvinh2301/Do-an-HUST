# Kiến trúc Hệ thống — Nền tảng Luyện thi IELTS Tích hợp AI (`Do-an-HUST`)

## 1. Sơ đồ Kiến trúc Tổng thể

```mermaid
flowchart LR
    subgraph Client["Trình duyệt người dùng (React 19 + Vite :5173)"]
        UI["LMS Web App (Student / Teacher / Admin)"]
        SDK["AI Engagement SDK (MediaPipe Face Landmarker 478 điểm + 52 Blendshapes)"]
        UI <--> SDK
    end

    subgraph Core["Core LMS Backend (Spring Boot 4.1.2 / Java 21 :8080)"]
        SEC["Spring Security + JWT HS256 + RBAC"]
        API["REST Controllers (/api/v1/*)"]
        SVC["Domain Services (LMS, Grading, Flashcard, Vocab, Analytics)"]
        SEC --> API --> SVC
    end

    subgraph AI["AI Microservices (Python / FastAPI)"]
        ASR["Whisper ASR Service (:8000) - faster-whisper"]
        ENG["Engagement & Satisfaction AI (:8001) - PhoBERT / Lexicon"]
    end

    subgraph External["Dịch vụ bên ngoài & Lưu trữ"]
        PG[("PostgreSQL 16 (:5432) + Flyway V1–V6")]
        LLM["Gemini LLM API (Chấm Writing/Speaking & Từ điển AI)"]
    end

    UI -- "HTTPS/JSON + JWT Bearer" --> SEC
    SVC -- "JPA / Hibernate" --> PG
    SVC -- "Multipart audio + X-API-Key" --> ASR
    SVC -- "JSON + X-API-Key" --> ENG
    SVC -- "REST JSON" --> LLM
```

## 2. Phân tách Trách nhiệm các Phân hệ

| Phân hệ | Công nghệ | Cổng | Trách nhiệm chính |
| :--- | :--- | :---: | :--- |
| **Frontend + AI-SDK** | React 19, TypeScript, Vite 6, Tailwind, TanStack Query, Zustand, MediaPipe | `5173` | Giao diện Học viên / Giảng viên / Quản trị; xử lý webcam cục bộ trên trình duyệt (không gửi ảnh khuôn mặt về server). |
| **Core LMS Backend** | Spring Boot 4.1.2, Java 21, Spring Security, JPA, Flyway | `8080` | Xác thực JWT, phân quyền RBAC/sở hữu khóa học, quản lý lộ trình học, chấm bài tự động, điều phối AI, tổng hợp phân tích lớp học. |
| **Whisper ASR Service** | Python 3.11, FastAPI, `faster-whisper` | `8000` | Tách transcript tiếng Anh và chỉ số giọng nói (`wpm`, `pause_count`, `longest_pause_sec`) trên worker thread không chặn event loop. |
| **Engagement AI Service** | Python 3.11, FastAPI, PhoBERT (ONNX/PyTorch) + Lexicon fallback | `8001` | Phân loại sắc thái nhận xét tiếng Việt (`negative`/`neutral`/`positive`) và tính chỉ số hài lòng đa phương thức `Sindex` (0–100). |
| **Database** | PostgreSQL 16 + Flyway (`V1`–`V6`) | `5432` | Lưu trữ bền vững toàn bộ dữ liệu LMS, bài nộp JSONB, từ vựng, flashcard và phiên giám sát AI. |

## 3. Kiến trúc Bảo mật & Quyền riêng tư

- **Xác thực & Phân quyền:** Stateless JWT (`HS256`), mật khẩu mã hóa `BCrypt`, bật `@EnableMethodSecurity` và kiểm tra quyền sở hữu khóa học (`CourseAccessService.requireCourseManager`) chống IDOR giữa các giảng viên/học viên.
- **Bảo mật liên dịch vụ:** Header `X-API-Key` so khớp constant-time (`MessageDigest.isEqual` / `hmac.compare_digest`) bảo vệ webhook `/api/v1/sessions/ai-analytics`, Engagement AI (`:8001`) và Whisper ASR (`:8000`).
- **Quyền riêng tư Camera AI:** Toàn bộ luồng video webcam chỉ được suy luận cục bộ trong trình duyệt qua WebAssembly/WebGL (MediaPipe); chỉ các chỉ số tổng hợp (`focusScore`, `eFaceScore`, `focusTimeline`, sự kiện sao nhãng > 5s) được lưu vào DB.
- **Chống gian lận kiểm tra:**
  - `GET /api/v1/exercises/{id}/practice` ẩn toàn bộ cờ đáp án đúng (`correct`) và lời giải; `FINAL_EXAM` bắt buộc có `FinalExamSession` đang hiệu lực.
  - Quiz Flashcard sử dụng `optionKey` ngẫu nhiên và `quizToken` ký HMAC-SHA256 để chống giả mạo đáp án hoặc loại câu hỏi.
- **Triển khai Offline MediaPipe:** Đặt `VITE_MEDIAPIPE_BASE_URL=/mediapipe` trong `frontend/.env` và sao chép `vision_bundle.mjs`, thư mục `wasm/`, và `face_landmarker.task` vào `frontend/public/mediapipe/` để chạy Camera AI không cần internet.
