# Tệp thêm và sửa trong Smart Calendar v2.2

| Tệp | Thay đổi |
| --- | --- |
| `index.html` | Nạp CSS và các mô-đun mới. |
| `js/app.js` | Gắn thời tiết và thiệp sau khối âm lịch, gắn bánh kem vào Lịch tháng và sinh nhật vào Sự kiện, chi tiết ngày, Quản trị. |
| `js/birthdays.js` | Thêm xử lý ngày sinh nhật, khoảng nhắc, giao diện và lưu cục bộ. |
| `js/birthday-cloud.js` | Thêm kết nối Firestore dùng chung tài khoản hiện hành, đọc công khai và ghi riêng/công khai nguyên tử. |
| `js/weather.js` | Thêm tải dự báo, kiểm tra dữ liệu, thời hạn bộ nhớ và trạng thái ngoại tuyến. |
| `css/smart-calendar.css` | Thêm kiểu hiển thị cho hai tính năng. |
| `assets/illustrations/icons/birthday-cake.svg`, `weather-*.svg` | Thêm một biểu tượng sinh nhật và tám biểu tượng thời tiết SVG. |
| `sw.js`, `asset-manifest.json` | Tăng bản bộ nhớ đệm, nạp sẵn tài nguyên và đánh dấu phiên bản. |
| `firestore.rules` | Bổ sung Rules sinh nhật trong mã nguồn đầy đủ. Update-only cung cấp đoạn ghép tại `docs/firestore-sinh-nhat.rules.txt`. |
| `README.md`, `CHANGELOG.md`, `docs/*` | Ghi phiên bản, danh sách tệp, hướng dẫn cài đặt và khôi phục. |
| `nghiem-thu/kiem-tra.cjs`, `nghiem-thu/ket-qua.json`, `nghiem-thu/KIEM_THU_V2.2.md` | Cập nhật bộ kiểm thử, kết quả và phạm vi nghiệm thu. |

Update-only dành cho 2.1.9. Các hình minh họa mùa, biểu tượng thanh menu và những tệp kết nối Firebase lấy từ repo hiện tại.
