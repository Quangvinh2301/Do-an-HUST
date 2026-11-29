# Tài liệu Giao tiếp API & Tích hợp Module AI vào Core LMS

**Người gửi:** Nguyễn Quang Vinh (Phụ trách Module AI)  
**Người nhận:** Trần Quốc Việt (Phụ trách Core LMS)  
**Base URL AI Service:** `http://localhost:8001/api/v1`  
**Xác thực:** Header `X-API-Key: hust_ielts_ai_secret_2026` (bỏ qua ở môi trường dev).

---

## 1. Nhúng React Component vào trang Học / Luyện thi IELTS

```jsx
import { AttentionMonitorWidget, LessonFeedbackModal } from './ai-sdk';

<AttentionMonitorWidget
  apiBaseUrl="http://localhost:8001/api/v1"
  apiKey="hust_ielts_ai_secret_2026"
  sessionId={currentSessionId}
  userId={currentUser.id}
  lessonId={lesson.id}
  lessonType="VIDEO_LECTURE"
  getCurrentVideoTime={() => videoRef.current?.currentTime || 0}
  onPauseContent={() => videoRef.current?.pause()}
  onResumeContent={() => videoRef.current?.play()}
/>
```

## 2. Danh sách Endpoints REST API

- `POST /api/v1/attention/session/start`: Khởi tạo phiên học AI.
- `POST /api/v1/attention/ingest`: Gửi điểm đặc trưng mỗi 10 giây và nhận kết quả cảnh báo mất tập trung 30s.
- `GET /api/v1/attention/session/{session_id}/timeline`: Lấy biểu đồ lịch sử tập trung của học viên.
- `POST /api/v1/satisfaction/compute`: Phân tích bình luận tiếng Việt + biểu cảm khuôn mặt + số sao để tính Chỉ số hài lòng đa phương thức.
- `GET /api/v1/analytics/lesson/{lesson_id}/report`: Xuất Heatmap tập trung và thống kê hài lòng toàn lớp cho Giảng viên.
