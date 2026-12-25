# Hướng dẫn Deploy Production — Hệ thống IELTS HUST AI

Tài liệu này hướng dẫn 3 phương án triển khai thực tế hệ thống **IELTS HUST AI** (5 dịch vụ: `PostgreSQL 16`, `Spring Boot Backend`, `React + Nginx Frontend`, `Engagement AI`, `Whisper ASR`) có **HTTPS đầy đủ** để Webcam MediaPipe và Micro Speaking hoạt động trên mọi trình duyệt.

---

## Lưu ý bắt buộc trước khi lên Production

1. **Bắt buộc HTTPS:** Chrome/Edge/Safari chặn API `getUserMedia()` (Webcam Camera AI & Micro Speaking) trên các địa chỉ `http://` không phải `localhost`. Do đó cần dùng **Phương án 1 (Caddy Auto-HTTPS)**, **Phương án 2 (Cloudflare Tunnel HTTPS miễn phí)** hoặc **Phương án 3 (Vercel + Render HTTPS)**.
2. **Tạo file biến môi trường `.env.prod`:**
   ```bash
   cp .env.prod.example .env.prod
   ```
   Điền tối thiểu các giá trị sau trong `.env.prod`:
   - `POSTGRES_PASSWORD`: mật khẩu mạnh cho PostgreSQL
   - `JWT_SECRET`: chuỗi ngẫu nhiên dài tối thiểu 32 ký tự
   - `GEMINI_API_KEY`: API key Gemini để chấm Writing/Speaking & tra từ AI
   - `CORS_ALLOWED_ORIGINS`: tên miền HTTPS thật (ví dụ `https://ielts.yourdomain.com`)
   - `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME`: thông tin tài khoản nhận chuyển khoản VietQR
   - `VITE_SHOW_DEMO_ACCOUNTS`: đặt `false` để ẩn nút điền mật khẩu demo trên trang đăng nhập (hoặc giữ `true` khi demo cho hội đồng).

---

## Phương án 1 (Khuyên dùng cho Thương mại): VPS Linux + Docker Compose + Tự động HTTPS (Caddy)

**Cấu hình VPS khuyến nghị:** Ubuntu 22.04/24.04, 4 vCPU, 8 GB RAM (để chạy mượt Whisper `small` `int8` + Spring Boot + PostgreSQL).

1. Trỏ bản ghi DNS `A` của tên miền `ielts.yourdomain.com` về địa chỉ IP VPS.
2. Cài Docker Engine & Docker Compose plugin trên VPS.
3. Clone mã nguồn, cấu hình `.env.prod` với `APP_DOMAIN=ielts.yourdomain.com`, rồi khởi chạy:
   ```bash
   # Khi dùng profile https, cổng 80/443 thuộc về Caddy nên đặt APP_HTTP_PORT=8088 để tránh trùng cổng 80
   APP_HTTP_PORT=8088 docker compose -f docker-compose.prod.yml --env-file .env.prod --profile https up -d --build
   ```
4. Caddy tự động cấp và gia hạn chứng chỉ SSL Let's Encrypt. Truy cập ngay `https://ielts.yourdomain.com`.
5. Kiểm tra trạng thái 6 container:
   ```bash
   docker compose -f docker-compose.prod.yml --profile https ps
   ```

---

## Phương án 2 (Nhanh nhất để nộp link HTTPS cho Thầy Cô — Miễn phí 100%): Docker Compose + Cloudflare Tunnel

Không cần mua VPS hay tên miền — chạy toàn bộ Docker trên máy cá nhân hoặc server phòng lab và mở ra link **HTTPS công khai** (`https://xxxx.trycloudflare.com`):

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod --profile tunnel up -d --build
docker logs ielts-prod-tunnel
```

Copy đường dẫn `https://....trycloudflare.com` in ra từ log `ielts-prod-tunnel`, cập nhật vào `CORS_ALLOWED_ORIGINS` (hoặc chạy với `APP_HTTP_PORT=80` + Nginx proxy cùng origin `/api/v1` nên **không hề bị lỗi CORS**!). Mọi tính năng kể cả **Camera AI, Micro Speaking, VietQR, Chứng chỉ PDF** đều chạy trọn vẹn qua HTTPS!

---

## Phương án 3: Triển khai Cloud tách dịch vụ (Vercel + Render)

1. **Backend + PostgreSQL + Engagement AI trên Render:**
   - Đẩy mã nguồn lên GitHub.
   - Trên Render Dashboard → **New → Blueprint** → chọn repo `Do-an-HUST` → Render tự động đọc file [`render.yaml`](../render.yaml) để dựng Database PostgreSQL, `ielts-hust-backend` và `ielts-hust-ai`.
   - Điền biến môi trường `GEMINI_API_KEY` và `CORS_ALLOWED_ORIGINS` (URL Vercel ở bước 2).
2. **Frontend trên Vercel:**
   - Import repo `Do-an-HUST` trên Vercel, chọn **Root Directory** là `frontend` (hoặc build từ root theo `frontend/vercel.json` đã cấu hình sẵn SPA rewrite).
   - Đặt biến môi trường trên Vercel:
     - `VITE_API_BASE_URL=https://<your-render-backend>.onrender.com/api/v1`
     - `VITE_USE_MOCK=false`
     - `VITE_MEDIAPIPE_BASE_URL=/mediapipe`
     - `VITE_SHOW_DEMO_ACCOUNTS=false`

---

## Kiểm tra nhanh sau khi Deploy (Smoke Test)

1. Truy cập `/` → Hiển thị **Trang chủ Landing Page công khai** với danh sách 8 khóa học, bảng giá Pro/VIP và đánh giá học viên.
2. Truy cập `/verify/HUST-IELTS-2026-0001` → Xác thực chứng chỉ công khai thành công.
3. Truy cập `/forgot-password` → Kiểm tra luồng tạo OTP và đặt lại mật khẩu.
4. Đăng nhập học viên → Mở `/pricing` & `/checkout?plan=PRO` → Áp dụng mã `HUST2026` → Sinh mã **VietQR** → Xác nhận thanh toán (Demo Webhook hoặc duyệt tại `/admin/revenue`) → Kiểm tra mở khóa khóa học & nâng Quota AI + Chuông thông báo.
5. Vào Hồ sơ `/profile` → Tải ảnh đại diện thật (`/api/v1/media/upload`) → F5 xác nhận ảnh vẫn lưu bền vững trên Volume `/app/data/uploads`.
6. Bật Camera AI trong bài học → Xác nhận trình duyệt xin quyền Webcam trên HTTPS và hiển thị thông báo quyền riêng tư `/privacy`.
