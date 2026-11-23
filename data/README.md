# Data Directory

Thư mục quản lý dữ liệu đề thi IELTS, audio Listening/Speaking và dữ liệu huấn luyện/đánh giá cho AI.

## Quy ước lưu trữ & Git

- **`raw/`**: Dữ liệu thô tải về hoặc audio gốc (**được ignore trong Git**, chỉ commit file nhỏ nếu thực sự cần bằng ngoại lệ).
- **`processed/`**: Dữ liệu đã tiền xử lý (**được ignore trong Git**).
- **`samples/`**: Dữ liệu mẫu dung lượng nhỏ (JSON/CSV) để test seed hoặc kiểm thử local (**được commit**).
- **`scripts/`**: Script làm sạch dữ liệu, convert format hoặc seed database (**được commit**).

> Không commit file media nặng (`*.mp3`, `*.wav`, `*.m4a`, `*.mp4`, `*.zip`, `*.tar.gz`) vào Git.
