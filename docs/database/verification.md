# Hướng dẫn Kiểm thử Thủ công Backend IELTS LMS

Tài liệu này mô tả các bước kiểm thử End-to-End với PostgreSQL, Flyway, JWT Bearer Authentication, Spring Data JPA Auditing, Soft Delete và Webhook AI Analytics.

## 1. Khởi động Database & Backend

1. Khởi động Docker Desktop, sau đó chạy PostgreSQL:
   ```powershell
   docker compose up -d postgres
   ```
2. Chạy ứng dụng Spring Boot (profile `dev` tự động chạy cả `db/migration` và `db/seed`):
   ```powershell
   cd backend
   $env:AI_WEBHOOK_API_KEY = "dev-webhook-secret"
   .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
   ```
   Tài khoản seed dev có sẵn (mật khẩu `password`):
   - Teacher: `teacher@ielts.local` (`id = 11111111-1111-1111-1111-111111111111`)
   - Student: `student@ielts.local` (`id = 22222222-2222-2222-2222-222222222222`)
   - Admin: `admin@ielts.local`

3. Lấy JWT Access Token cho Teacher và Student:
   ```powershell
   $TEACHER_TOKEN = (Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/v1/auth/login `
     -ContentType "application/json" `
     -Body '{"email":"teacher@ielts.local","password":"password"}').data.accessToken

   $STUDENT_TOKEN = (Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/v1/auth/login `
     -ContentType "application/json" `
     -Body '{"email":"student@ielts.local","password":"password"}').data.accessToken
   ```

---

## 2. Kiểm thử JPA Auditing (`created_at`, `created_by`)

Gọi API tạo khóa học mới bằng JWT của Teacher:

```powershell
curl.exe -X POST http://localhost:8080/api/v1/courses `
  -H "Authorization: Bearer $TEACHER_TOKEN" `
  -H "Content-Type: application/json" `
  -d '{"teacherId":"11111111-1111-1111-1111-111111111111","title":"IELTS Listening Foundation","description":"Khoa hoc nen tang","difficultyLevel":"BEGINNER","estimatedDuration":120,"passThreshold":6.5}'
```

Lưu `<COURSE_ID>` từ response. Kiểm tra trong PostgreSQL:

```sql
SELECT id, title, created_at, created_by, updated_at, updated_by, is_deleted
FROM courses;
```

Kết quả mong đợi: `created_by = 'teacher@ielts.local'`, `created_at` tự động điền, `is_deleted = false`.

---

## 3. Kiểm thử Xóa mềm (Soft Delete) & Phân quyền

1. Tạo một Section và Lesson thuộc khóa học vừa tạo (dùng `Authorization: Bearer $TEACHER_TOKEN`):
   ```powershell
   curl.exe -X POST http://localhost:8080/api/v1/courses/<COURSE_ID>/sections `
     -H "Authorization: Bearer $TEACHER_TOKEN" `
     -H "Content-Type: application/json" `
     -d '{"title":"Section 1: Overview","skillType":"LISTENING","ordering":1}'

   curl.exe -X POST http://localhost:8080/api/v1/sections/<SECTION_ID>/lessons `
     -H "Authorization: Bearer $TEACHER_TOKEN" `
     -H "Content-Type: application/json" `
     -d '{"title":"Lesson 1","lessonType":"VIDEO","videoUrl":"https://cdn.example.com/v1.mp4","videoDuration":600,"ordering":1}'
   ```
2. Gọi `DELETE /api/v1/lessons/<LESSON_ID>` bằng `$TEACHER_TOKEN` (nếu gọi bằng `$STUDENT_TOKEN` sẽ nhận `403 Forbidden`).
3. Kiểm tra PostgreSQL: bản ghi vẫn tồn tại với `is_deleted = true`, còn API `GET /api/v1/sections/<SECTION_ID>/lessons` trả về `[]`.

---

## 4. Kiểm thử Tích hợp Dữ liệu AI (JSONB)

1. Tạo Study Session mới bằng JWT Student (Backend tự lấy `userId` từ JWT):
   ```powershell
   curl.exe -X POST http://localhost:8080/api/v1/sessions `
     -H "Authorization: Bearer $STUDENT_TOKEN" `
     -H "Content-Type: application/json" `
     -d '{}'
   ```
   Lưu `<SESSION_ID>`.

2. Gửi payload AI tới webhook `/api/v1/sessions/ai-analytics` kèm header `X-API-Key` khớp với `AI_WEBHOOK_API_KEY`:
   ```powershell
   curl.exe -X POST http://localhost:8080/api/v1/sessions/ai-analytics `
     -H "X-API-Key: dev-webhook-secret" `
     -H "Content-Type: application/json" `
     -d '{"session_id":"<SESSION_ID>","e_face_score":0.8732,"sentiment_label":"POSITIVE","satisfaction_index":0.9125,"detected_aspects":[{"aspect":"Nội dung","sentiment":"POSITIVE","score":0.93}]}'
   ```

3. Kiểm tra dữ liệu JSONB trong PostgreSQL:
   ```sql
   SELECT id, e_face_score, sentiment_label, satisfaction_index, detected_aspects, jsonb_typeof(detected_aspects)
   FROM study_sessions
   WHERE id = '<SESSION_ID>';
   ```
