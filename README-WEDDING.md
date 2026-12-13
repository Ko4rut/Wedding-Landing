# Wedding Landing — giao diện demo

Giải nén vào thư mục gốc dự án Next.js đã init, ghi đè `src/app/page.tsx`, `globals.css`, `layout.tsx`. Giữ nguyên package.json, lockfile và .git. Chạy `npm run dev`, `npm run lint`, `npm run build`.

- Nội dung tập trung ở `src/app/wedding.ts`; tên, ngày, lịch trình là dữ liệu minh họa.
- Ảnh đang được đọc từ `public/wedding/*.jpg` theo cập nhật của dự án.
- Mục 05 là sổ lời chúc công khai, không còn RSVP.
- Bản đồ và QR chưa hiển thị khi chưa có URL/ảnh thật. QR nếu dùng cần ảnh local hoặc cấu hình Next Image cho remote.
- Không thêm dependencies. Nếu favicon mặc định Next.js vẫn xuất hiện, thay hoặc xóa `src/app/favicon.ico`.
- Chưa chạy được build/lint với dependencies của repo trong môi trường tạo gói.

## Sổ lời chúc
- Production dùng Google Sheets qua Apps Script, xem [hướng dẫn cài đặt](docs/google-sheets-guestbook.md).
- Local không cấu hình lưu tại `.data/wishes.jsonl`.
- API GET/POST `/api/wishes`; giữ giới hạn tên 80, lời chúc 500 ký tự. Không thêm dependencies.
