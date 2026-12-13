# Sổ lời chúc — Google Sheets

1. Tạo một Google Sheet mới, để chế độ chia sẻ Restricted (Riêng tư).
2. Extensions (Tiện ích mở rộng) > Apps Script. Xóa code mặc định và dán toàn bộ file `scripts/guestbook.gs` trong repo.
3. Save. Chọn hàm `setupGuestbook`, bấm Run và cấp quyền cho script của chính bạn. Hàm tự tạo tab Wishes, header, lưu ID spreadsheet và sinh khóa ngẫu nhiên. Không đổi tên tab hoặc header.
4. Project Settings (bánh răng) > Script Properties: copy giá trị `WEDDING_SECRET`. Không gửi khóa cho người khác, không commit lên GitHub.
5. Deploy > New deployment > Web app. Execute as: Me; Who has access: Anyone (không phải Anyone with Google account). Authorize access nếu được hỏi. Copy Web app URL kết thúc bằng /exec. Sheet vẫn để riêng tư; script chỉ nhận request có secret đúng.
6. Vercel > Project > Settings > Environment Variables (Production): thêm `GOOGLE_SHEETS_WEB_APP_URL` (URL /exec) và `GOOGLE_SHEETS_SECRET` (giá trị WEDDING_SECRET).
7. Redeploy commit mới nhất. GET /api/wishes phải trả {"wishes":[]} nếu Sheet trống. Gửi thử một lời chúc, kiểm tra Sheet và một trình duyệt khác. Xóa dòng test rồi bấm Làm mới trên website.

Sửa trực tiếp cột B (Tên), C (Lời chúc); xóa cả dòng để xóa lời chúc. Giữ ID và thời gian ISO của các dòng hiện hữu. Không nhập công thức vào các cột dữ liệu. Không cần deploy lại khi chỉ sửa nội dung Sheet. Nếu sửa Apps Script, tạo phiên bản mới trong Manage deployments > Edit và giữ URL cũ nếu có thể.

Local không cấu hình vẫn lưu .data/wishes.jsonl. Nếu có hai biến môi trường trên, local cũng dùng Sheet thật; không dùng lời chúc thử trên Sheet thật nếu không định xóa. Production thiếu cấu hình trả 503. Không có migration từ Redis/JSON. Giới hạn 2000 lời chúc, 40 lần ghi mỗi phút theo phút lịch, chưa có moderation/CAPTCHA. Apps Script có quota và độ trễ riêng.
