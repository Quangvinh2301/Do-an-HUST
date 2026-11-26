# IELTS Speaking ASR Service (`faster-whisper` + FastAPI)

Dịch vụ nhận diện giọng nói tiếng Anh (`POST /transcribe`) cho kỹ năng **IELTS Speaking** trong hệ thống IELTS LMS. Service nhận file âm thanh (`wav`, `mp3`, `webm`, `ogg`, `m4a`...) từ Backend Spring Boot, trích xuất transcript cùng các chỉ số lưu loát (thời lượng, tốc độ nói WPM, số lần & độ dài ngừng nghỉ) và trả về JSON theo [speaking_asr.schema.json](./schema/speaking_asr.schema.json).

## 1. Cài đặt môi trường (Windows / PowerShell)

```powershell
cd ai
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r asr_service\requirements.txt
```

> `faster-whisper` đi kèm PyAV nên tự giải mã `webm`, `ogg`, `mp3`, `wav` mà không cần cài thêm `ffmpeg`.

## 2. Chạy ASR Service

```powershell
cd ai
.\.venv\Scripts\python.exe asr_service\app.py
```

Service mặc định lắng nghe tại `http://127.0.0.1:8000` (khớp với cấu hình `app.speaking.asr.url` của Backend):
- `GET /health`: Trả `200 OK` khi model Whisper đã tải xong.
- `POST /transcribe`: Nhận multipart form field `audio`.

### Biến môi trường tùy chọn
- `ASR_MODEL_SIZE` (mặc định `small`; có thể đổi sang `base` hoặc `tiny` để tải nhanh hơn trên CPU).
- `ASR_DEVICE` (mặc định `cpu`).
- `ASR_COMPUTE_TYPE` (mặc định `int8`).
- `ASR_PORT` (mặc định `8000`).

## 3. Chạy trọn bộ chấm điểm Speaking với Backend

1. Chạy `ai` service ở Terminal 1 (chờ log `model whisper-small loaded`).
2. Chạy Backend ở Terminal 2 với `GEMINI_API_KEY`:
   ```powershell
   cd backend
   $env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
   $env:SPEAKING_ASR_FAKE = "false"
   .\mvnw.cmd spring-boot:run
   ```
3. Khi học viên ghi âm nộp bài trên Frontend, Backend gửi audio sang `http://127.0.0.1:8000/transcribe`, nhận transcript + speech features, rồi gửi sang Gemini để chấm 4 tiêu chí IELTS Speaking.
