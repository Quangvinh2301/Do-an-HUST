# Hướng dẫn Kiểm thử Thủ công Backend IELTS LMS (Giai đoạn 5)

Tài liệu này mô tả các bước kiểm thử End-to-End với PostgreSQL, Flyway, Spring Data JPA Auditing, Soft Delete và Webhook tích hợp YOLO AI.

## 1. Khởi động Database & Backend

1. Khởi động Docker Desktop, sau đó chạy PostgreSQL:
   ```powershell
   docker compose up -d postgres
   ```
2. Chạy ứng dụng Spring Boot (profile `dev` mặc định sẽ chạy cả `db/migration` và `db/seed`):
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   Tài khoản seed dev có sẵn:
   - Teacher: `teacher@ielts.local` / `password` (`id = 11111111-1111-1111-1111-111111111111`)
   - Student: `student@ielts.local` / `password` (`id = 22222222-2222-2222-2222-222222222222`)

---

## 2. Kiểm thử JPA Auditing (`created_at`, `created_by`)

Gọi API tạo khóa học mới bằng Basic Auth (`teacher@ielts.local:password`):

```powershell
curl.exe -u teacher@ielts.local:password -X POST http://localhost:8080/api/v1/courses `
  -H "Content-Type: application/json" `
  -d '{"teacherId":"11111111-1111-1111-1111-111111111111","title":"IELTS Listening Foundation","description":"Khoa hoc nen tang","difficultyLevel":"BEGINNER","estimatedDuration":120,"passThreshold":6.5}'
```

Lưu lại `<COURSE_ID>` từ response. Kiểm tra trong PostgreSQL:

```sql
SELECT id, title, created_at, created_by, updated_at, updated_by, is_deleted
FROM courses;
```

Kết quả mong đợi: `created_by` là `teacher@ielts.local`, `created_at` được tự động điền, `is_deleted = false`.

---

## 3. Kiểm thử Xóa mềm (Soft Delete)

1. Tạo một Section thuộc khóa học vừa tạo:
   ```powershell
   curl.exe -u teacher@ielts.local:password -X POST http://localhost:8080/api/v1/courses/<COURSE_ID>/sections `
     -H "Content-Type: application/json" `
     -d '{"title":"Section 1: Overview","skillType":"LISTENING","ordering":1}'
   ```
   Lưu `<SECTION_ID>`.

2. Tạo một Lesson trong Section:
   ```powershell
   curl.exe -u teacher@ielts.local:password -X POST http://localhost:8080/api/v1/sections/<SECTION_ID>/lessons `
     -H "Content-Type: application/json" `
     -d '{"title":"Lesson 1","lessonType":"VIDEO","videoUrl":"https://cdn.example.com/v1.mp4","videoDuration":600,"ordering":1}'
   ```
   Lưu `<LESSON_ID>`.

3. Gọi API `DELETE` để xóa bài học:
   ```powershell
   curl.exe -u teacher@ielts.local:password -X DELETE http://localhost:8080/api/v1/lessons/<LESSON_ID>
   ```

4. Kiểm tra trong PostgreSQL bằng SQL thuần:
   ```sql
   SELECT id, title, is_deleted, updated_at FROM lessons;
   ```
   Kết quả mong đợi: Bản ghi vẫn tồn tại trong DB với `is_deleted = true`.

5. Gọi API `GET` danh sách bài học theo section:
   ```powershell
   curl.exe -u teacher@ielts.local:password http://localhost:8080/api/v1/sections/<SECTION_ID>/lessons
   ```
   Kết quả mong đợi: `data` trả về mảng rỗng `[]` (bài học đã bị lọc khỏi kết quả bởi `@SQLRestriction("is_deleted = false")`).

---

## 4. Kiểm thử Tích hợp Dữ liệu AI (JSONB)

1. Tạo một Study Session mới (ví dụ dùng tài khoản student):
   ```powershell
   curl.exe -u student@ielts.local:password -X POST http://localhost:8080/api/v1/sessions `
     -H "Content-Type: application/json" `
     -d '{"userId":"22222222-2222-2222-2222-222222222222"}'
   ```
   Lưu `<SESSION_ID>` từ response.

2. Gửi payload AI (dựa trên file mẫu `docs/api/ai-analytics-sample.json`, thay `<uuid-from-POST-/sessions>` bằng `<SESSION_ID>`). Lưu ý endpoint webhook AI không yêu cầu đăng nhập:
   ```powershell
   curl.exe -X POST http://localhost:8080/api/v1/sessions/ai-analytics `
     -H "Content-Type: application/json" `
     -d '{"session_id":"<SESSION_ID>","e_face_score":0.8732,"sentiment_label":"POSITIVE","satisfaction_index":0.9125,"detected_aspects":[{"aspect":"Nội dung","sentiment":"POSITIVE","score":0.93},{"aspect":"Giải thích","sentiment":"NEUTRAL","score":0.61}]}'
   ```

3. Kiểm tra dữ liệu JSONB trong PostgreSQL:
   ```sql
   SELECT id, e_face_score, sentiment_label, satisfaction_index, detected_aspects, jsonb_typeof(detected_aspects)
   FROM study_sessions
   WHERE id = '<SESSION_ID>';
   ```
   Kết quả mong đợi: `jsonb_typeof(detected_aspects)` là `'array'`, các trường số và chuỗi khớp chính xác payload đã gửi.
