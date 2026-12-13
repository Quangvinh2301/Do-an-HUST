# Tài liệu Giao tiếp API & Tích hợp Module AI vào Core LMS

Tài liệu này mô tả hợp đồng giao tiếp thực tế giữa **Frontend (`frontend/` + `ai-sdk/`)**, **Core LMS Backend (`backend/`, cổng `8080`)**, và **2 AI Microservices (`ai/`)**:

- **Whisper ASR Speaking (`ai/asr_service/app.py`)**: `http://127.0.0.1:8000`
- **Engagement & Satisfaction AI (`ai/app/main.py`)**: `http://127.0.0.1:8001`

> **Lưu ý bảo mật:** Không bao giờ truyền server-to-server `API_KEY` vào mã nguồn trình duyệt (React). Frontend chỉ gọi Core LMS Backend (`/api/v1/...`) bằng JWT của học viên; Core LMS Backend gọi nội bộ tới FastAPI AI Service kèm header `X-API-Key` đọc từ biến môi trường (`ENGAGEMENT_AI_API_KEY`, `SPEAKING_ASR_API_KEY`).

---

## 1. Nhúng `AiEngagementWidget` trên Frontend

Frontend import trực tiếp từ `@ai-sdk/*` (`ai-sdk/lib/*`) thông qua alias Vite và nhúng component `AiEngagementWidget`:

```tsx
import { AiEngagementWidget } from '@/components/ai/AiEngagementWidget'

<AiEngagementWidget
  variant="floating"
  contentType="PRACTICE"
  initialAi={examAiInit}
  defaultExpanded={true}
/>
```

Dữ liệu hình ảnh webcam chỉ được xử lý cục bộ trên trình duyệt bằng MediaPipe Face Landmarker; chỉ các chỉ số tổng hợp (`focusScore`, `eFaceScore`, `focusTimeline`, `events` > 5s) được gửi về Core LMS Backend.

---

## 2. Endpoints Core LMS Backend (`http://localhost:8080/api/v1`)

| Method | Path | Xác thực | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/sessions` | JWT (`STUDENT`/`TEACHER`/`ADMIN`) | Khởi tạo `StudySession` gắn với user đang đăng nhập |
| `GET` | `/api/v1/sessions/{id}` | JWT (chủ phiên / `ADMIN`) | Xem thông tin tập trung & hài lòng của phiên học |
| `POST` | `/api/v1/sessions/{id}/engagement` | JWT (chủ phiên / `ADMIN`) | Lưu tổng hợp mức độ tập trung (`focusScore`, `eFaceScore`, `focusTimeline`, `events` > 5s) vào bảng `study_sessions` & `attention_events` |
| `POST` | `/api/v1/sessions/{id}/feedback` | JWT (chủ phiên / `ADMIN`) | Backend gọi nội bộ tới Engagement AI (`POST :8001/v1/satisfaction`) để tính `Sindex` đa phương thức và lưu kết quả |
| `POST` | `/api/v1/sessions/ai-analytics` | Header `X-API-Key` (`AI_WEBHOOK_API_KEY`) | Webhook dịch vụ nội bộ cập nhật phân tích AI cho `study_sessions` |

---

## 3. Endpoints AI Microservices nội bộ

### Engagement & Satisfaction AI (`http://127.0.0.1:8001`)
- `GET /health` — Kiểm tra trạng thái & model cảm xúc đang nạp (`onnx` / `torch` / `lexicon-fallback`).
- `POST /v1/satisfaction` — Tính chỉ số hài lòng đa phương thức `Sindex = 100 · (w_f·Eface + w_t·Etext + w_s·Stars/5)` (header `X-API-Key` nếu cấu hình `API_KEY`).
- `POST /v1/sentiment` — Phân loại sắc thái nhận xét tiếng Việt (`negative` / `neutral` / `positive`).
- `POST /v1/expression/aggregate` — Tổng hợp cửa sổ biểu cảm `expression_windows` thành `eface`.

### Whisper ASR Speaking (`http://127.0.0.1:8000`)
- `GET /health` — Kiểm tra trạng thái nạp model Whisper.
- `POST /transcribe` — Nhận multipart field `audio`, trả về `transcript` và `features` (`duration_sec`, `word_count`, `speech_rate_wpm`, `pause_count`, `total_pause_sec`, `longest_pause_sec`). Hỗ trợ header `X-API-Key` khi đặt `ASR_API_KEY`.
