# Wedding Landing — giao diện demo

Giải nén vào thư mục gốc dự án Next.js đã init, ghi đè `src/app/page.tsx`, `globals.css`, `layout.tsx`. Giữ nguyên package.json, lockfile và .git. Chạy `npm run dev`, `npm run lint`, `npm run build`.

- Nội dung tập trung ở `src/app/wedding.ts`; tên, ngày, lịch trình là dữ liệu minh họa.
- Ảnh WebP được cắt từ mockup AI đã duyệt, có độ phân giải thấp; thay bằng ảnh cưới thật trong `public/wedding/` trước khi công bố. Không phải ảnh chụp thật.
- RSVP chỉ lưu bản thử nghiệm trên trình duyệt (localStorage), không gửi dữ liệu đến server. Không dùng để thu phản hồi thật.
- Bản đồ và QR chưa hiển thị khi chưa có URL/ảnh thật. QR nếu dùng cần ảnh local hoặc cấu hình Next Image cho remote.
- Không thêm dependencies. Nếu favicon mặc định Next.js vẫn xuất hiện, thay hoặc xóa `src/app/favicon.ico`.
- Chưa chạy được build/lint với dependencies của repo trong môi trường tạo gói.
