# Module AI phân tích mức độ Tập trung & Hài lòng đa phương thức

**Đề tài:** Xây dựng hệ thống học và luyện thi IELTS thông minh tích hợp AI phân tích mức độ tập trung và hài lòng đa phương thức
*(Multimodal Engagement & Satisfaction Analytics for Smart IELTS Learning and Practice System)*

Gói này là **phần AI** cắm vào Core LMS sẵn có (Next.js + Spring Boot + PostgreSQL). Nó gồm các phân hệ trong báo cáo khung:

| Mã | Phân hệ | Nằm ở đâu |
|----|---------|-----------|
| MD-03 | AI đánh giá mức độ tập trung thời gian thực (MediaPipe, Head Pose PnP, EAR, hành vi tab, Mini Quiz) | `frontend/src/ai-engagement/core`, `browser`, `components` |
| MD-04 | AI phân tích mức độ hài lòng đa phương thức (Eface + PhoBERT Etext + sao → Sindex) | `ai-service/` + `FeedbackForm` |
| MD-05 | Analytics Dashboard (biểu đồ cá nhân, heatmap giảng viên) | `StudentDashboard`, `TeacherDashboard`, `backend-spring/.../AnalyticsService` |
| MD-06 | Quyền riêng tư & đóng gói | xử lý ảnh cục bộ, `Dockerfile`, `docker-compose.ai.yml` |
| SW-02 | AI Microservice FastAPI + PhoBERT | `ai-service/app` |
| DA-03 | Cấu hình mô hình & script đánh giá | `core/config.ts`, `ai-service/training`, `ai-service/experiments` |

---

## 1. Kiến trúc

```mermaid
flowchart LR
  subgraph Browser["Trình duyệt học viên (Next.js)"]
    CAM[Webcam] --> MP[MediaPipe Face Landmarker<br/>478 landmarks + 52 blendshapes]
    MP --> FE[Trích đặc trưng mỗi khung<br/>POSIT yaw/pitch/roll · EAR · valence]
    TAB[visibilitychange · focus · chuột/phím · video] --> BEH[BehaviorTracker]
    FE --> SC[AttentionScorer<br/>giây → trượt 10 s → cửa sổ 10 s]
    BEH --> SC
    SC -->|"< 40% trong 30 s"| QUIZ[Mini Quiz / cảnh báo]
  end
  SC -- "cửa sổ 10 s (chỉ số, KHÔNG ảnh)" --> API[Spring Boot<br/>/api/engagement/*]
  FB[Sao + nhận xét] --> API
  API -- "valence các cửa sổ + nhận xét + sao" --> AI[AI Service FastAPI<br/>PhoBERT → Etext · Sindex]
  API <--> DB[(PostgreSQL<br/>eg_session · eg_attention_window<br/>eg_satisfaction · eg_quiz_event)]
  DB --> DASH[Dashboard học viên & Heatmap giảng viên]
```

**Quyền riêng tư (MD-06):** khung hình webcam chỉ tồn tại trong bộ nhớ trình duyệt; sau `extractFrameFeatures()` chỉ còn các con số. Ảnh thu nhỏ 32×24 dùng đo độ sáng bị xoá ngay (`clearRect`). Máy chủ không bao giờ nhận ảnh, video hay landmarks — chỉ nhận chỉ số tổng hợp mỗi 10 giây. Camera là **opt-in** (`ConsentDialog`), có chế độ học không camera và quyền camera được giải phóng khi kết thúc buổi học.

## 2. Cấu trúc thư mục

```
ielts-ai-engagement/
├── frontend/                       # chép src/ai-engagement vào dự án Next.js
│   ├── src/ai-engagement/
│   │   ├── core/                   # LOGIC AI THUẦN (không phụ thuộc React) — có unit test
│   │   │   ├── headPose.ts         # PnP bằng POSIT + phân rã Euler
│   │   │   ├── ear.ts              # Eye Aspect Ratio
│   │   │   ├── expression.ts       # blendshapes → valence (Eface)
│   │   │   ├── calibration.ts      # hiệu chỉnh cá nhân 5 giây
│   │   │   ├── attentionScorer.ts  # Spose, Seye, Sbehavior → Ascore, can thiệp
│   │   │   ├── satisfaction.ts     # Sindex (bản xem trước phía client)
│   │   │   └── config.ts           # TOÀN BỘ trọng số & ngưỡng (DA-03)
│   │   ├── browser/                # engine điều phối camera, MediaPipe, hành vi trình duyệt
│   │   ├── components/             # SmartLessonPlayer, MiniQuiz, Feedback, Dashboard, Heatmap
│   │   ├── hooks/useEngagementSession.ts
│   │   └── api.ts                  # client gọi Spring Boot
│   ├── src/app/…                   # 3 trang mẫu (App Router)
│   └── tests/core.test.ts          # 16 test
├── demo/                           # trang demo độc lập + CÔNG CỤ THỰC NGHIỆM (dùng chung core)
├── ai-service/                     # FastAPI + PhoBERT
│   ├── app/                        # API: /v1/sentiment, /v1/satisfaction, /v1/expression/aggregate
│   ├── training/                   # fine-tune PhoBERT trên UIT-VSFC, đánh giá, xuất ONNX
│   ├── experiments/                # đánh giá tập trung (F1), FPS, độ trễ API
│   └── tests/
├── backend-spring/                 # package Spring Boot chép vào Core LMS
│   └── src/main/java/vn/edu/hust/ielts/engagement/{config,domain,repository,dto,service,web}
│       src/main/resources/db/migration/V100__engagement_module.sql
└── docker-compose.ai.yml
```

## 3. Chạy thử nhanh (không cần LMS)

```bash
# 1) AI service (chưa có PhoBERT sẽ tự dùng bộ phân tích dự phòng để chạy được end-to-end)
cd ai-service
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt torch --extra-index-url https://download.pytorch.org/whl/cpu
uvicorn app.main:app --port 8000          # Swagger: http://localhost:8000/docs

# 2) Trang demo (phải phục vụ qua http://localhost để trình duyệt cho dùng camera)
cd ../demo && python -m http.server 5500  # mở http://localhost:5500
```

Trên demo (“Phòng đo”): **Khởi động → Hiệu chỉnh 5 giây → Bắt đầu ghi**, thử quay đi / cúi xuống / nhắm mắt / chuyển tab để thấy các kênh tín hiệu thay đổi và Mini Quiz bật sau 30 giây; **Dừng ghi** để gửi sao + nhận xét và nhận Sindex. Trang hiển thị lưới 478 điểm mốc và trục tư thế đầu, bản ghi đa kênh (tư thế, EAR, S<sub>pose</sub>, S<sub>eye</sub>, S<sub>beh</sub>, A(t)), phương trình Ascore với giá trị thực, thống kê phiên và ma trận nhầm lẫn trực tiếp khi chạy kịch bản thực nghiệm. Số liệu FPS/độ trễ hiện ở cột phải.

> Demo nạp MediaPipe từ CDN. Để chạy offline: tải gói `@mediapipe/tasks-vision@0.10.14` (thư mục `wasm/` + `vision_bundle.mjs`) và `face_landmarker.task` vào `demo/mediapipe/`, rồi mở `http://localhost:5500/?mp=/mediapipe&model=/mediapipe/face_landmarker.task`.
> Sau khi sửa code trong `frontend/src/ai-engagement`, chạy `cd frontend && npm i && npm run build:demo` để cập nhật `demo/lib`.

## 4. Tích hợp vào Core LMS

### 4.1 Frontend (Next.js App Router, TypeScript)

1. Chép `frontend/src/ai-engagement/` vào `src/` của dự án; chép các trang trong `frontend/src/app/` (hoặc chỉ dùng component).
2. `npm i @mediapipe/tasks-vision@0.10.14`
3. Đảm bảo alias `@/*` → `src/*` trong `tsconfig.json` (mặc định của `create-next-app`).
4. Cấu hình cách lấy JWT (một lần, ví dụ trong `app/providers.tsx`):
   ```ts
   import { configureEngagementApi } from '@/ai-engagement';
   configureEngagementApi({ baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL, getToken: () => localStorage.getItem('accessToken') });
   ```
5. Thay `<video>` trong trang bài giảng bằng:
   ```tsx
   <SmartLessonPlayer lessonId={lesson.id} courseId={lesson.courseId} title={lesson.title} videoSrc={lesson.videoUrl} contentType="VIDEO" />
   ```
   - `contentType="PRACTICE"` → chỉ cảnh báo nhẹ; `"TEST"` (thi thử tính giờ) → chỉ ghi log, **không** ngắt bài thi.
   - Trang `/lessons/[id]/smart` lấy bài giảng từ `GET /api/lessons/{id}`; sửa hàm `fetchLesson()` nếu API của nhóm khác.
6. Dashboard: `<StudentDashboard />` (trang `/me/engagement`) và `<TeacherDashboard courseId={…} />` (trang `/teacher/courses/[id]/engagement`).
7. Lưu ý: dùng thẻ `<video>` HTML5 cho bài giảng (iframe YouTube làm mất focus cửa sổ khi bấm vào → Sbehavior bị tính "mất focus").

### 4.2 Backend (Spring Boot 3.x, Java 17+)

1. Chép package `vn.edu.hust.ielts.engagement` (đổi tên package nếu muốn). Nếu nằm ngoài package gốc của `@SpringBootApplication`, khai báo thêm `scanBasePackages`, `@EnableJpaRepositories`, `@EntityScan` (xem `application-engagement.example.yml`).
2. Phụ thuộc cần có: `spring-boot-starter-web`, `-data-jpa`, `-security`, `-validation`, driver PostgreSQL.
3. Tạo bảng: chạy `V100__engagement_module.sql` (Flyway) — có sẵn 5 câu Mini Quiz chung. Nếu dùng `ddl-auto=update`, Hibernate tự tạo bảng nhưng cần chạy tay phần `INSERT` câu hỏi.
4. Thêm khoá `engagement.*` vào `application.yml` (mẫu ở `application-engagement.example.yml`), quan trọng nhất:
   - `lesson-catalog.course-lessons-sql`: câu SQL đọc bài giảng theo khoá học từ bảng của nhóm (sai SQL thì heatmap vẫn chạy nhưng tên bài là "Bài #id").
   - `teacher-authorities`: authority của vai trò Giảng viên/Quản trị viên trong JWT.
5. `SecurityContextCurrentUserProvider` tự dò user ID (principal có `getId()`/`getUserId()`, claim JWT `userId`, hoặc `username` là số). Nếu không khớp, tạo bean `@Primary` cài đặt `CurrentUserProvider`.
6. Mini Quiz lấy từ bảng `eg_mini_quiz_question` (theo `lesson_id`, không có thì lấy câu chung). Muốn dùng ngân hàng câu hỏi IELTS sẵn có, sửa `EngagementService.miniQuiz()`.

### 4.3 AI Service & PhoBERT

```bash
cd ai-service
pip install -r requirements-train.txt
# Tải UIT-VSFC (train/dev/test: sents.txt, sentiments.txt) hoặc dùng --hf
python -m training.train_phobert --data-dir data/UIT-VSFC --output models/phobert-uit-vsfc --fp16   # nên chạy trên GPU (Colab/Kaggle)
python -m training.export_onnx --model-dir models/phobert-uit-vsfc                                     # tuỳ chọn: phục vụ CPU nhanh hơn
python -m training.evaluate_phobert --data-dir data/UIT-VSFC --model-dir models/phobert-uit-vsfc --backend onnx
```

`train_phobert.py` dùng `vinai/phobert-base-v2`, tách từ bằng pyvi (lưu vào `preprocess.json` để suy luận dùng đúng cách tách từ), trọng số lớp cân bằng, chọn checkpoint theo Macro-F1 trên tập dev, rồi xuất báo cáo trên tập test vào `models/phobert-uit-vsfc/eval/`.

### 4.4 Docker Compose

```bash
docker compose -f docker-compose.yml -f docker-compose.ai.yml up -d --build
```
Đổi tên service `backend` trong `docker-compose.ai.yml` cho khớp tệp compose gốc. Mô hình được mount từ `ai-service/models` (không đóng vào image).

## 5. Mô hình toán học (dùng cho Chương III)

Tất cả tham số nằm trong `core/config.ts` (phiên bản `v1.0`, được lưu cùng mỗi phiên học để tái lập).

**Đặc trưng mỗi khung hình** (xử lý 10 khung/giây):
- *Tư thế đầu:* POSIT giải bài toán PnP giữa 6 điểm mô hình khuôn mặt 3D (chóp mũi, cằm, 2 khoé mắt ngoài, 2 khoé miệng) và landmark 2D tương ứng → ma trận quay R → Euler (yaw, pitch, roll); trừ tư thế chuẩn đo lúc hiệu chỉnh. Điểm tư thế
  `p = min(r(|yaw|; 20°, 45°), r(|pitch|; 15°, 35°), r(|roll|; 25°, 50°))`, với `r(x; a, b)` = 1 nếu x ≤ a, 0 nếu x ≥ b, tuyến tính ở giữa.
- *Mắt:* `EAR = (‖p2−p6‖ + ‖p3−p5‖) / (2‖p1−p4‖)`; ngưỡng cá nhân `τ = clip(0.72·EAR_chuẩn, 0.14, 0.28)`. Mắt nhắm liên tục > 400 ms mới tính là buồn ngủ (chớp mắt bình thường không bị trừ). `o = 1` nếu có mặt và không buồn ngủ.
- *Cổng chú ý:* `p_pose = p·o`, `p_eye = o·𝟙[p > 0]`. Lý do: cộng tuyến tính độc lập khiến "quay hẳn đi nhưng mắt vẫn mở" được ~60 điểm và "nhắm mắt nhìn thẳng" được ~70 điểm (đều thành *Giảm tập trung*); có cổng chú ý, các kịch bản quay đi / cúi điện thoại / ngủ gật đều cho ≈ 30 điểm → *Mất tập trung*. Đã kiểm chứng bằng unit test.

**Mỗi giây:** `Spose`, `Seye` = trung bình `p_pose`, `p_eye`;
`Sbehavior = (r_focus + (r_visible − r_focus)·0.6) · (active ? 1 : 0.5)` — r_visible: tỉ lệ thời gian tab hiển thị, r_focus: tỉ lệ cửa sổ có focus, active: có tương tác gần đây (45 s với video, 90 s luyện tập, 120 s thi thử) hoặc video đang phát.

**Điểm tập trung:** `A = 100·(w1'·Spose + w2'·Seye + w3·Sbehavior)/(w1' + w2' + w3)`, `(w1, w2, w3) = (0.4, 0.3, 0.3)`, `w1' = w1·q`, `w2' = w2·q`, `q = min(1, chất lượng ảnh/0.6)` → ánh sáng kém hoặc ngồi quá xa thì tự dựa nhiều hơn vào hành vi trình duyệt (phương án giảm thiểu rủi ro trong mục 3.4). Không có tín hiệu hình ảnh (tắt camera, tab ẩn) → `A = 100·Sbehavior`.
Điểm tức thời = trung bình trượt 10 giây; mỗi 10 giây lưu một cửa sổ `Ascore` = trung bình `A` trong cửa sổ. Phân loại: ≥ 75 *Tập trung cao*, 40–74 *Giảm tập trung*, < 40 *Mất tập trung*.
**Can thiệp:** điểm tức thời < 40 liên tục 30 giây → tạm dừng video + Mini Quiz (VIDEO), cảnh báo (PRACTICE), chỉ ghi log (TEST); sau khi trả lời có 120 giây chờ. Sau quiz có gợi ý *tua lại 30 giây* hoặc *giảm tốc độ phát* (Stretch Goal 1).

**Hài lòng:** `Sindex = 100·(0.3·Eface + 0.4·Etext + 0.3·Sao/5)`
- `Eface` = valence trung bình (theo số khung có mặt) với `valence = clip(0.5 + 0.9·(positive − negative − 0.5·confused), 0, 1)` tính từ blendshapes đã trừ mức nền cá nhân (positive: cười, nheo má; negative: nhíu mày, trễ môi, nhăn mũi; confused: nhướng mày trong). 0.5 = trung tính.
- `Etext = P(tích cực) + 0.5·P(trung tính)` từ PhoBERT.
- Thiếu phương thức nào thì chuẩn hoá lại trọng số trên phần còn lại. Phân loại: ≥ 70 *Hài lòng*, 40–69 *Bình thường*, < 40 *Chưa hài lòng*.

## 6. API

**Spring Boot** (JWT của LMS):

| Phương thức | Đường dẫn | Mô tả |
|---|---|---|
| POST | `/api/engagement/sessions` | Tạo phiên (lessonId, courseId, contentType, cameraEnabled, videoDurationSec, configVersion) |
| POST | `/api/engagement/sessions/{id}/windows` | Lô cửa sổ 10 giây (idempotent theo `index`) |
| POST | `/api/engagement/sessions/{id}/quiz-events` | Kết quả Mini Quiz / cảnh báo |
| POST | `/api/engagement/sessions/{id}/end` | Kết thúc + FPS, độ trễ |
| POST | `/api/engagement/sessions/{id}/feedback` | Sao + nhận xét → Sindex (AI lỗi → tính dự phòng không có Etext) |
| GET | `/api/engagement/sessions/{id}/timeline` | Điểm theo phút, đoạn mất tập trung, Sindex |
| GET | `/api/engagement/me/sessions` | Lịch sử của học viên |
| GET | `/api/engagement/lessons/{id}/mini-quiz` | Một câu hỏi nhanh |
| GET | `/api/engagement/analytics/courses/{id}/heatmap` | Heatmap (giảng viên/quản trị) |
| GET | `/api/engagement/analytics/lessons/{id}` | Phân bố mức tập trung, sắc thái, nhận xét gần đây |

**AI Service** (Swagger tự sinh tại `/docs`): `GET /health`, `POST /v1/sentiment`, `POST /v1/expression/aggregate`, `POST /v1/satisfaction`.

## 7. Thực nghiệm & bảng Chỉ số – Ngưỡng – Minh chứng

| Chỉ số | Ngưỡng | Cách đo trong gói này |
|---|---|---|
| Độ chính xác nhận diện tập trung | Accuracy/F1 ≥ 80% | Demo → mục 3 "Kịch bản thực nghiệm": 10 bước × 20 s (nhìn thẳng, quay ngang, cúi điện thoại, ghi chép, nhắm mắt, chuyển tab, rời chỗ…), tự gán nhãn từng cửa sổ 10 s, **không ghi lại video** → Xuất CSV → `python -m experiments.evaluate_attention --pred results/windows_*.csv --skip-transition`. Với tập video ghi sẵn DA-02: chọn nguồn "Video ghi sẵn", đặt *Mã người tham gia* = video_id, rồi chạy kèm `--labels labels.csv` (cột `video_id, segment, label`). Đầu ra: accuracy, macro-F1, F1 nhị phân "mất tập trung", ma trận nhầm lẫn, độ chính xác theo kịch bản, quét ngưỡng để hiệu chỉnh. |
| Macro-F1 PhoBERT | ≥ 85% | `python -m training.evaluate_phobert …` → `eval/test_metrics.json` (kèm weighted-F1, từng lớp, dự đoán từng câu để phân tích lỗi). |
| FPS trình duyệt | ≥ 15 FPS | Demo → Xuất "Hiệu năng (CSV)" → `python -m experiments.perf_report --perf results/perf_*.csv`. Báo cáo cả FPS thực tế (bị giới hạn bởi `targetFps`, mặc định 10 để tiết kiệm CPU) và *năng lực xử lý* = 1000/độ trễ suy luận. Để đo FPS thực tế tối đa, đặt FPS mục tiêu = 30 trên demo. CPU/RAM đo song song bằng Task Manager. |
| Độ trễ API | ≤ 2 s | `python -m experiments.benchmark_api --url http://localhost:8000 -n 200 -c 4` (hoặc `--spring … --token … --session …` để đo end-to-end). |

Mọi số liệu đều truy xuất được từ tệp CSV/JSON do các script này sinh ra (đúng checklist mục 3.3).

## 8. Kiểm thử

```bash
cd frontend && npm i && npm test          # 16 test: POSIT, EAR, cổng chú ý, chuyển tab, chớp mắt/buồn ngủ, cooldown, Sindex…
cd ai-service && python -m pytest -q      # Sindex, tiền xử lý, đánh giá tập trung, hiệu năng, API (khi đã cài fastapi + httpx)
```
`backend-spring/src/test` có JUnit cho công thức Sindex phía Java.

## 9. Hạn chế cần nêu trong báo cáo

- **Eface là chỉ báo gián tiếp:** blendshapes đo hoạt động cơ mặt (cười, nhíu mày), không phải nhận diện cảm xúc thật; khi học đa số thời gian mặt trung tính nên Eface thường quanh 0.5. Vì vậy trọng số Eface (0.3) thấp hơn Etext (0.4).
- **UIT-VSFC mất cân bằng:** lớp Trung tính chỉ chiếm vài phần trăm nên Macro-F1 thường thấp hơn Accuracy đáng kể; ngưỡng 85% Macro-F1 có thể khó đạt — nên báo cáo cả weighted-F1 và F1 từng lớp, và thử `--class-weights sqrt`, `--epochs`, `phobert-large`.
- **Bộ phân tích dự phòng (lexicon)** chỉ để hệ thống chạy khi chưa có trọng số PhoBERT; không dùng số liệu của nó trong báo cáo.
- **Tư thế đầu:** POSIT dùng mô hình khuôn mặt trung bình và tiêu cự xấp xỉ = độ rộng ảnh; sai số tuyệt đối vài độ được bù bằng bước hiệu chỉnh tư thế chuẩn. Có thể so sánh với ma trận biến đổi của MediaPipe (chọn trong demo).
- **Nhìn màn hình phụ / đọc tài liệu giấy** có thể bị tính là giảm tập trung; kính phản quang, ánh sáng yếu làm EAR nhiễu (đã giảm bằng trọng số theo chất lượng ảnh).
- Gửi bù dữ liệu khi đóng tab (`keepalive`) là best-effort; dữ liệu đến 10 giây cuối có thể mất nếu trình duyệt bị tắt đột ngột.
