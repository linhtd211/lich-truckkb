# Kết quả kiểm thử Lịch Trực KCB v2.2

Ngày kiểm thử 01/12/2026. Các ca dữ liệu sinh nhật dùng cán bộ mẫu.

| Hạng mục | Phạm vi đã chạy và kết quả |
| --- | --- |
| Bộ hồi quy Node.js | 17 nhóm đạt. Đối chiếu kết quả lịch trên 10.958 ngày, kiểm tra lịch và ngày nghỉ, lịch âm, dữ liệu cũ, xếp vòng, đổi ca, chỉ định, sửa tên, quyền ghi lịch trong mô phỏng và bộ nhớ Service Worker. |
| Quy tắc sinh nhật | Trùng sinh nhật, một bánh kem mỗi ngày và đủ tên trong chi tiết. Ngày 29/02 giữ nguyên trong năm nhuận và chuyển thành 28/02 trong năm không nhuận. Nhắc qua 31/12. Dữ liệu riêng và thẻ rỗng được ẩn. |
| API thời tiết | Gọi endpoint Open-Meteo cho tọa độ Thạch Thất và nhận dữ liệu hiện tại, ngày dự báo và nhiệt độ thấp–cao. Kiểm thử trên giao diện dùng phản hồi cố định, có kiểm tra chặn gọi lặp, mất mạng, lỗi API và trạng thái lần đầu chưa có dữ liệu. |
| Firestore Emulator | Đã chạy Rules thật trên emulator. Khách đọc lịch và sinh nhật đã công khai; khách và tài khoản thường không ghi được; quản trị đọc phần riêng, lưu, công khai, thu hồi, xóa và chỉnh số ngày nhắc. Từ chối ngày sai, năm sinh và bản công khai lệch dữ liệu riêng. Kiểm thử cả luồng REST của ứng dụng với token thử trên emulator. |
| Chromium headless | Đã thao tác giao diện ở 320, 390, 430 và 520 px. Đã kiểm tra khối giờ và âm lịch đứng trước thời tiết, menu tại đáy có vị trí ổn định, không tràn ngang, đăng nhập và lưu/xóa sinh nhật, hai người cùng ngày và nhắc sự kiện. |
| Nâng bản PWA | Đã cài/reopen 2.1.9 trên localhost và chuyển lên 2.2 ở cùng URL. Cache mới thay cache cũ. Làm mới trang ngoại tuyến vẫn thấy lịch trực, thời tiết đã lưu kèm trạng thái, và giữ nguyên chuỗi dữ liệu lịch cục bộ. |

`ket-qua.json` ghi các nhóm kiểm tra Node.js. Có thể chạy lại bằng `node nghiem-thu/kiem-tra.cjs` từ mã nguồn đầy đủ. Để đối chiếu 10.958 ngày, đặt `VISUAL20_BASELINE` trỏ tới thư mục gốc Visual 2.0 đã giải nén.

## Phạm vi còn cần nghiệm thu

Vùng an toàn và thao tác trên iPhone thật, repo GitHub đang triển khai và cấu hình Firebase sản xuất chưa được kiểm tra trong đợt này. Rules trong gói dùng địa chỉ mẫu. Khi áp dụng, ghép vào Rules đang chạy với đúng điều kiện cấp quyền của dự án và thử bằng quản trị cùng khách chưa đăng nhập.
