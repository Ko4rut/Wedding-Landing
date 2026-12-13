# Wedding Landing — giao diện demo

Giải nén vào thư mục gốc dự án Next.js đã init, ghi đè `src/app/page.tsx`, `globals.css`, `layout.tsx`. Giữ nguyên package.json, lockfile và .git. Chạy `npm run dev`, `npm run lint`, `npm run build`.

- Nội dung tập trung ở `src/app/wedding.ts`; tên, ngày, lịch trình là dữ liệu minh họa.
- Ảnh đang được đọc từ `public/wedding/*.jpg` theo cập nhật của dự án.
- Mục 05 là sổ lời chúc công khai, không còn RSVP.
- Bản đồ và QR chưa hiển thị khi chưa có URL/ảnh thật. QR nếu dùng cần ảnh local hoặc cấu hình Next Image cho remote.
- Không thêm dependencies. Nếu favicon mặc định Next.js vẫn xuất hiện, thay hoặc xóa `src/app/favicon.ico`.
- Chưa chạy được build/lint với dependencies của repo trong môi trường tạo gói.

## Sổ lời chúc
- Local: chạy `npm run dev`. Nếu chưa cấu hình Redis, API lưu tại `.data/wishes.jsonl` (không commit).
- Production (Vercel hoặc serverless): tạo một Redis database riêng tại https://console.upstash.com/ và lấy REST URL + REST Token. Thêm hai biến môi trường ở server/deployment:
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
- Không thêm tiền tố NEXT_PUBLIC, không commit token. Redeploy sau khi cấu hình. Nếu thiếu biến trong production, API trả 503, không báo gửi thành công giả.
- API GET/POST `/api/wishes`. Tên tối đa 80 ký tự, lời chúc tối đa 500 ký tự. Giới hạn 2.000 lời chúc, không tự xóa dữ liệu; Redis có giới hạn 40 lượt gửi/phút trên toàn sổ.
- Lời chúc hiện công khai ngay khi gửi; chưa có trang quản trị, kiểm duyệt hay CAPTCHA. Có thể xóa lời chúc vi phạm bằng Redis console (LREM với JSON chính xác). Dùng database riêng cho đám cưới.
- Dữ liệu local không tự chuyển lên Redis. Kiểm thử: gửi lời chúc, tải lại trang, mở cửa sổ ẩn danh cùng URL để xác nhận dữ liệu chung. Không gửi nội dung thật vào môi trường thử nghiệm.
