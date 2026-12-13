# Bộ 15 Câu Hỏi – Đáp Phản Biện Hội Đồng ĐATN
**Đề tài:** Xây dựng nền tảng học và luyện thi IELTS trực tuyến tích hợp Trí tuệ nhân tạo giám sát tập trung, phân tích hài lòng đa phương thức và chấm điểm tự động  
**Sinh viên thực hiện:** Nguyễn Quang Vinh (`20220805P`) & Trần Quốc Việt (`20220441P`) — Lớp Kỹ thuật Điện tử Viễn thông - 01  
**Giảng viên hướng dẫn:** Nguyễn Anh Quang — Trường Điện - Điện tử, ĐHBK Hà Nội

---

## Phần A — Thị giác máy tính & Xử lý tín hiệu (Camera AI)

### Câu 1: Tại sao nhóm tự cài đặt thuật toán POSIT thay vì gọi `cv2.solvePnP` của OpenCV?
**Trả lời chuẩn:**
- Toàn bộ phân hệ giám sát tập trung chạy **trực tiếp trên trình duyệt** để bảo vệ quyền riêng tư (không truyền ảnh webcam lên server). Nếu dùng `OpenCV.js`, kích thước gói WebAssembly lên tới ~8–10 MB gây tải trang chậm và tốn RAM.
- Thuật toán **POSIT (DeMenthon & Davis, 1995)** chỉ cần 6 điểm mốc 3D không đồng phẳng, tính trước ma trận giả nghịch đảo $B = (A^T A)^{-1} A^T$ một lần duy nhất, sau đó mỗi khung hình chỉ thực hiện vài phép nhân ma trận $3 \times 5$ lặp hội tụ ($\text{tol} = 10^{-5}$, tối đa 30 vòng), đạt thời gian thực thi **dưới `0,05 ms`/khung hình** (có thể đo trực tiếp trên trang `/ai-lab` ngay trước hội đồng).

### Câu 2: Camera webcam chưa hiệu chuẩn nội tham (camera intrinsics) thì làm sao POSIT tính góc chính xác?
**Trả lời chuẩn:**
- Với webcam laptop tiêu chuẩn (góc nhìn ngang FOV $\approx 50^\circ\text{–}60^\circ$), nhóm xấp xỉ tiêu cự $f \approx W_{\text{frame}}$ và tâm quang học tại $(W/2, H/2)$.
- Quan trọng hơn, hệ thống có bước **hiệu chỉnh gốc 2 giây đầu phiên (Calibration)**: đo góc tư thế tự nhiên $(\text{yaw}_0, \text{pitch}_0, \text{roll}_0)$ rồi trừ độ lệch (`subtractPose`), nên sai số tĩnh do vị trí đặt webcam cao/thấp hoặc lệch trái/phải đều được triệt tiêu.

### Câu 3: Khi người học chớp mắt bình thường, hệ thống có báo nhầm là buồn ngủ không?
**Trả lời chuẩn:**
- Không. Chớp mắt sinh lý trung bình kéo dài `100–300 ms`. Hệ thống áp dụng hai cơ chế chống báo nhầm:
  1. **Ngưỡng EAR cá nhân hóa:** $T_{\text{EAR}} = \text{clamp}(0.72 \times \text{EAR}_{\text{baseline}}, 0.14, 0.28)$ để thích nghi cả người mắt to và mắt hẹp.
  2. **Bộ lọc thời gian `blinkMaxMs = 400 ms`:** Chỉ khi $\text{EAR} < T_{\text{EAR}}$ kéo dài liên tục trên `400 ms` mới gắn cờ buồn ngủ (`drowsy = true`), còn dưới `400 ms` chỉ tính là một nhịp chớp mắt bình thường.

### Câu 4: Nếu phòng học thiếu sáng hoặc sinh viên tắt camera thì điểm tập trung `A_score` tính thế nào?
**Trả lời chuẩn:**
- Hệ thống dùng hệ số tin cậy thị giác $q = \min(1, \text{quality}/0.6)$ để tự động giảm trọng số $w_{\text{pose}}$ và $w_{\text{eye}}$ khi ánh sáng kém.
- Khi tắt camera ($S_{\text{pose}} = \text{null}$), `AttentionScorer` tự động chuyển sang chế độ `behavior-only`, tính điểm hoàn toàn từ hành vi trình duyệt $A_{\text{score}} = 100 \times S_{\text{behavior}}$ (dựa trên tỷ lệ tab hiển thị, trạng thái focus cửa sổ và thời gian nhàn rỗi).

### Câu 5: Hệ thống xử lý vấn đề quyền riêng tư hình ảnh sinh viên như thế nào?
**Trả lời chuẩn:**
- 100% khung hình webcam được suy luận cục bộ trong bộ nhớ trình duyệt qua WebGL/WebAssembly (MediaPipe chạy offline từ `frontend/public/mediapipe/`).
- Không có bất kỳ ảnh khuôn mặt hay luồng video nào rời khỏi máy người học. Dữ liệu gửi về PostgreSQL chỉ là các con số tổng hợp (`focusScore`, `eFaceScore`, `focusTimeline` theo cửa sổ 10 giây và sự kiện sao nhãng > 5 giây).

---

## Phần B — Xử lý ngôn ngữ tự nhiên (PhoBERT, S_index, Whisper, Gemini)

### Câu 6: Tại sao tính `E_text = P(positive) + 0.5 * P(neutral)` thay vì lấy nhãn argmax cứng?
**Trả lời chuẩn:**
- Lấy nhãn cứng (ví dụ gán `1.0 / 0.5 / 0.0`) làm mất thông tin về **độ tự tin của mô hình** (một câu tích cực chắc chắn 98% sẽ bị đánh đồng với câu tích cực lưỡng lự 51%).
- Công thức kỳ vọng xác suất $E_{\text{text}} = P(\text{pos}) + 0.5\,P(\text{neu}) \in [0, 1]$ là hàm liên tục, phản ánh mượt mức độ hài lòng và tránh nhảy bậc đột ngột trong `S_index`.

### Câu 7: Tập UIT-VSFC có lớp Trung tính chỉ chiếm ~4%, nhóm xử lý mất cân bằng dữ liệu thế nào?
**Trả lời chuẩn:**
- Trong script [train_phobert.py](file:///d:/Do-an-HUST/ai/training/train_phobert.py), nhóm áp dụng hàm mất mát Cross-Entropy có trọng số lớp cân bằng nghịch đảo tần suất (`--class-weights balanced`), đánh giá bằng **Macro-F1** thay vì chỉ nhìn Accuracy, và xuất mô hình sang **ONNX Runtime** ([export_onnx.py](file:///d:/Do-an-HUST/ai/training/export_onnx.py)) để giảm thời gian suy luận trên CPU.

### Câu 8: Nếu học viên chỉ chấm sao mà không viết nhận xét hoặc không bật camera thì `S_index` có bị lệch thang 0–100 không?
**Trả lời chuẩn:**
- Không. Công thức `compute_sindex` luôn chuẩn hóa lại tổng trọng số của các phương thức có mặt về 1:
  $$S_{\text{index}} = 100 \cdot \frac{\sum_{i \in M} w_i x_i}{\sum_{i \in M} w_i}$$
- Ví dụ nếu chỉ có nhận xét văn bản ($w_t=0.4$) và sao ($w_s=0.3$), trọng số hiệu dụng tự chuẩn hóa thành $0.4/0.7 \approx 57.1\%$ và $0.3/0.7 \approx 42.9\%$, đảm bảo `S_index` luôn nằm đúng trên thang `0–100` (đã có unit test `test_compute_sindex_renormalizes_missing_modalities` kiểm chứng).

### Câu 9: Độ trễ của Whisper ASR khi chạy trên CPU xử lý thế nào để không làm treo server FastAPI?
**Trả lời chuẩn:**
- Dịch vụ Whisper ASR (`:8000`) dùng `faster-whisper` (CTranslate2) lượng tử hóa **`int8`** trên CPU, bật **VAD filter** để bỏ qua khoảng lặng vô ích, và bọc bước suy luận trong `asyncio.to_thread` kèm `threading.Lock` nên không bao giờ khóa event loop của FastAPI (các yêu cầu `/health` vẫn phản hồi tức thì ~2 ms).

### Câu 10: Nếu Gemini API chấm Writing/Speaking trả về điểm bất thường hoặc không đúng định dạng thì sao?
**Trả lời chuẩn:**
- Backend áp đặt prompt JSON có cấu trúc chặt chẽ, kiểm tra và làm tròn điểm từng tiêu chí lẫn Overall Band bằng hàm `roundToHalfBand` ($\text{round}(\text{clamp}(x, 0, 9)\times 2)/2$).
- Nếu học viên thấy điểm AI chưa hợp lý, hệ thống có sẵn quy trình **Phúc khảo AI (Human-in-the-loop)**: học viên gửi lý do phúc khảo, Giảng viên mở bài (kèm nghe lại audio Speaking) để đối chiếu và ghi đè điểm Band cuối cùng.

---

## Phần C — Kiến trúc Hệ thống, Bảo mật & Kiểm thử

### Câu 11: Tại sao tách thành Spring Boot Backend + 2 Python FastAPI thay vì viết tất cả bằng một ngôn ngữ?
**Trả lời chuẩn:**
- Tầng LMS cốt lõi cần tính toàn vẹn giao dịch ACID, phân quyền RBAC chặt chẽ và kiểm định lược đồ nghiêm ngặt (`Hibernate validate` + `Flyway`), vốn là thế mạnh của hệ sinh thái **Java 21 / Spring Boot**.
- Trong khi đó, các thư viện AI chuẩn công nghiệp (`faster-whisper`, `transformers`, `onnxruntime`, `pyvi`) nằm trong hệ sinh thái **Python**. Tách vi dịch vụ giúp mỗi thành phần mở rộng độc lập, cập nhật mô hình AI không cần biên dịch lại Backend.

### Câu 12: Hệ thống chống gian lận trong Final Exam và Flashcard Quiz bằng cách nào?
**Trả lời chuẩn:**
- **Final Exam:** Học viên phải hoàn thành 100% bài giảng và bộ Flashcard bắt buộc mới được mở khóa (`FinalExamStatus.eligible`); đồng hồ đếm ngược được quản lý phía server qua bảng `final_exam_sessions` (hết giờ server từ chối nhận bài, tránh sửa đồng hồ máy tính); endpoint `/practice` loại bỏ toàn bộ cờ `correct` và giải thích khỏi JSON trả về.
- **Flashcard Quiz:** Mỗi lần sinh đề tạo `optionKey` ngẫu nhiên và ký **`quizToken` bằng HMAC-SHA256** chứa ánh xạ đáp án — học viên không thể sửa request JSON để gian lận điểm.

### Câu 13: Làm sao ngăn chặn lỗ hổng IDOR (học viên A xem/sửa bài của học viên B hoặc nghe trộm audio Speaking)?
**Trả lời chuẩn:**
- Mọi endpoint bài nộp (`/api/v1/submissions/{id}`, `/appeal`, `/audio`) đều kiểm tra quyền sở hữu tại `SubmissionServiceImpl.assertCanViewSubmission`: `STUDENT` chỉ truy cập bài của chính mình, `TEACHER` chỉ truy cập bài thuộc khóa mình phụ trách, `ADMIN` có toàn quyền.
- Riêng tệp audio Speaking không bao giờ lộ đường dẫn đĩa (`file:///`), mà được stream qua endpoint yêu cầu JWT Bearer kèm kiểm tra chuẩn hóa đường dẫn chống `path traversal` (`candidate.startsWith(dir)`).

### Câu 14: Vì sao dùng JSONB trong PostgreSQL thay vì tạo thêm nhiều bảng con cho AI Feedback và Focus Timeline?
**Trả lời chuẩn:**
- Cấu trúc phản hồi AI 5 Tab (`criteria`, `evidence`, `strengths`, `upgraded_version`, `sample_answer`) và chuỗi thời gian `focus_timeline` có tính bán cấu trúc và cần đọc/ghi nguyên khối theo từng bài nộp hoặc phiên học. Lưu bằng `JSONB` của PostgreSQL 16 giúp tránh hàng chục phép `JOIN` không cần thiết, dễ dàng mở rộng trường AI mới (như nâng từ 4 tiêu chí lên 5 Tab mà không vỡ dữ liệu cũ) trong khi vẫn hỗ trợ lập chỉ mục GIN nếu cần truy vấn sâu.

### Câu 15: Nhóm phân chia công việc như thế nào và kết quả kiểm thử đạt bao nhiêu?
**Trả lời chuẩn:**
- Nhóm phối hợp chặt chẽ theo mô hình Agile trên GitHub (tổng cộng **374 tệp, ~43.000 dòng mã**): phân công rõ ràng giữa mảng Core Backend / CSDL / Bảo mật / Tích hợp LLM–Whisper và mảng Frontend React 19 / MediaPipe AI-SDK / PhoBERT S_index / Báo cáo & Kiểm thử.
- Hệ thống đạt **70/70 kiểm thử tự động thành công (100%)** gồm **63 JUnit 6 Backend tests** (bảo mật, JWT, chấm điểm, phúc khảo, kiểm định SQL Flyway), **7 Python unittest AI**, và `npx tsc --noEmit` đạt **0 lỗi**.
