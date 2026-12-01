# Cập nhật Lịch Trực KCB v2.2

Gói Update-only dành cho Visual 2.1.9. Mã nguồn đầy đủ có cấu hình Firebase mẫu để chạy cục bộ. Ứng dụng hiện tại dùng HTML, CSS và JavaScript thuần với Firebase compat.

## Chuẩn bị

1. Ghi lại commit đang triển khai và lưu bản sao Rules hiện hành từ Firebase console. Giữ nguyên URL ứng dụng để PWA và dữ liệu cục bộ dùng đúng nguồn gốc.
2. Giải nén Update-only vào đúng thư mục chứa `index.html`, xem lại diff rồi commit lên nhánh triển khai. Gói giữ lại `js/firebase-config.js`, `js/cloud.js`, workflow và `firestore.rules` đang có trong repo.
3. Mở app khi có mạng sau khi deploy. Bản PWA hiện có sẽ nhận Service Worker mới và có thể tự tải lại một lần.

## Bật sinh nhật trên Firebase

Ứng dụng dùng dự án Firebase và tài khoản quản trị đang có. Thời tiết và lịch trực chạy độc lập với Rules sinh nhật. Nếu chưa bổ sung quyền mới, Quản trị hiển thị trạng thái chưa tải được sinh nhật.

1. Mở **Firestore Database → Rules** trong dự án đang đồng bộ. Dùng `docs/firestore-sinh-nhat.rules.txt` làm đoạn ghép bên trong `match /databases/{database}/documents`. Giữ nguyên các quy tắc đang bảo vệ tài liệu `lichtruc/kcb` và danh sách quản trị.
2. Trong hàm `isScheduleAdmin()` của đoạn ghép, dùng đúng điều kiện quản trị hiện hành. Giá trị `admin@example.com` chỉ là ví dụ. Nếu dự án đã có hàm quyền quản trị trùng tên hoặc có wildcard cấp quyền rộng, tích hợp bằng cách dùng chung điều kiện hiện hành và kiểm tra quyền trên ba đường dẫn mới trước khi Publish.
3. Publish Rules và thử bằng một tài khoản quản trị cùng một cửa sổ chưa đăng nhập. Chỉ bật **Hiện trên lịch xem không đăng nhập** khi cán bộ đồng ý công khai ngày/tháng gắn với tên đã có trên lịch. Kiểm tra chế độ riêng, bật hiển thị và thu hồi hiển thị.

Mỗi sinh nhật riêng nằm ở `kcbBirthdayPrivate/{id}`. Bản công khai ở `kcbBirthdayPublic/{id}` chỉ có ngày và tháng, tên lấy từ danh sách cán bộ đang dùng. Quản trị và bản công khai được cập nhật cùng một lần ghi nguyên tử. Cài đặt số ngày nhắc nằm ở `kcbBirthdaySettings/reminder`. Không có bước di chuyển hay khởi tạo lại dữ liệu lịch. Công khai rồi thu hồi không thể xóa các bản người xem đã tự sao chép hoặc cache trên thiết bị đang ngoại tuyến.

Ở chế độ cục bộ, mã PIN chỉ hạn chế thao tác giao diện và dữ liệu sinh nhật lưu trên trình duyệt của thiết bị. Quản trị cloud cần có mạng và quyền Firestore.

## Thời tiết và các quy ước hiển thị

Widget dùng Open-Meteo cho tọa độ cố định khu vực Liên Quan, Thạch Thất. API công khai miễn phí của nhà cung cấp dành cho mục đích phi thương mại. Giao diện có ghi nguồn. Dữ liệu cập nhật tối đa mỗi 30 phút khi mở ngày hôm nay, dùng bản lưu gần nhất nếu lỗi hoặc mất mạng. Lịch ngày khác vẫn xem bình thường.

Thứ tự trang Hôm nay là thẻ ngày và người trực, giờ và âm lịch, thời tiết, rồi thiệp sinh nhật nếu có. Bộ lọc lịch tháng, ngày lễ và thanh menu đáy dùng giao diện 2.1.9. Mục Sự kiện nhắc mặc định 3 ngày và có thể chỉnh 0–30 ngày. Sinh nhật 29/02 xuất hiện ngày 28/02 ở năm không nhuận.

## Khôi phục

1. Revert commit v2.2 hoặc triển khai lại đúng bản 2.1.9 đã lưu lên cùng URL. Giữ nguyên cấu hình kết nối Firebase. Mở lại PWA khi có mạng để nhận Service Worker theo bản cũ.
2. Dữ liệu lịch trực ở Firestore và bộ nhớ cục bộ vẫn dùng đường dẫn/cấu trúc cũ. Dữ liệu sinh nhật ở ba đường dẫn riêng. Nếu muốn ngừng cung cấp sinh nhật cho lịch mở sau khi quay lui, khôi phục Rules đã sao lưu, hoặc chặn đọc công khai cho `kcbBirthdayPublic` theo nhu cầu. Có thể giữ các tài liệu sinh nhật để dùng khi bật lại v2.2.
3. Kiểm tra một ca trực, lịch sử đổi ca và đăng nhập quản trị sau khi quay lui.
