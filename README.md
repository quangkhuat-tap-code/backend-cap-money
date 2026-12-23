# CapMoney Backend

API Node.js + Express + MySQL cho app Android CapMoney.

## Yêu cầu

- Node.js 18 trở lên
- MySQL 8 đang chạy ở máy local

## Cài đặt và chạy

1. Cài thư viện:

   ```bash
   npm install
   ```

2. Tạo file `.env` từ file mẫu, rồi sửa `DB_USER`, `DB_PASS` cho đúng MySQL trên máy:

   ```bash
   cp .env.example .env
   ```

   Thay `JWT_SECRET` bằng chuỗi ngẫu nhiên của riêng máy bạn (repo công khai, không dùng lại chuỗi mẫu). Tạo chuỗi bằng lệnh:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

   Đổi `JWT_SECRET` thì mọi phiên đăng nhập cũ hết hiệu lực, app tự về màn Đăng nhập.

3. Tạo database `capmoney`, 6 bảng và danh mục mặc định (chạy lại nhiều lần không bị trùng):

   ```bash
   npm run db:init
   ```

4. (Tuỳ chọn) Thêm dữ liệu test: user id 1 và 2 ví (Tiền mặt 2.000.000, Ngân hàng 5.000.000):

   ```bash
   node scripts/run-sql.js database_dev_seed.sql
   ```

5. Chạy server (tự khởi động lại khi sửa code):

   ```bash
   npm run dev
   ```

   Server chạy ở `http://localhost:5000`. Gọi `GET http://localhost:5000/api/xyz` thấy JSON `"Không tìm thấy API"` là đã chạy.

## Tài khoản demo có dữ liệu ảo

```bash
npm run seed:demo
```

Tạo tài khoản `demo@capmoney.test` (mật khẩu ở `DEMO_USER` trong `scripts/seed-demo.js`) với 3 ví, giao dịch thu/chi 3 tháng gần nhất, chuyển tiền giữa các ví và 5 ngân sách tháng hiện tại (có mục vượt và gần chạm hạn mức). Chạy lại sẽ xoá dữ liệu cũ của tài khoản demo rồi tạo lại.

## Lấy token để test API

```bash
npm run dev:token
```

Lệnh in ra JWT của user id 1, hạn 30 ngày. Muốn user khác thì thêm id: `npm run dev:token -- 2`.

Gửi kèm header `Authorization: Bearer <token>` cho mọi API, trừ đăng ký và đăng nhập.

## Kết nối từ app Android

- Emulator: `http://10.0.2.2:5000/api/` (đã cấu hình sẵn trong `ServerConfig.java`).
- Điện thoại thật: điện thoại và máy tính dùng chung Wi-Fi, nhập IP của máy tính ở dòng “Máy chủ” trên màn Đăng nhập, hoặc Tab Cá nhân → Địa chỉ máy chủ.
- Ảnh upload lưu ở `public/uploads/`, truy cập qua `http://<host>:5000/uploads/<tên file>`.

## Chạy test

Chạy test bằng lệnh:

```bash
npm test
```

Không cần bật MySQL. Các test hiện kiểm tra:

- Hàm tính khoảng tháng và năm.
- API từ chối token thiếu, sai hoặc hết hạn.
- API đăng ký, đăng nhập và đổi mật khẩu từ chối dữ liệu không hợp lệ.
- API tạo ví, cập nhật ví và chuyển tiền từ chối dữ liệu không hợp lệ.

Các test chưa kiểm tra những trường hợp cần đọc hoặc ghi dữ liệu trong MySQL, như đăng ký hoặc đăng nhập thành công, cập nhật ví thành công và chuyển tiền.

## Khuôn JSON trả về

Mọi API đều trả đúng 3 trường:

```json
{ "success": true, "message": "...", "data": { } }
```

Lỗi thì `success: false` và `data: null`.

## Danh sách API

| Method | Đường dẫn | Mô tả | Cần đăng nhập |
|---|---|---|---|
| POST | `/api/auth/register` | Đăng ký tài khoản | Không |
| POST | `/api/auth/login` | Đăng nhập | Không |
| GET | `/api/auth/profile` | Xem thông tin tài khoản | Có |
| PUT | `/api/auth/password` | Đổi mật khẩu | Có |
| POST | `/api/auth/avatar` | Tải ảnh đại diện lên, `multipart/form-data`, ảnh ở field `image` (≤ 5MB, JPG/PNG/WEBP) | Có |
| GET | `/api/transactions?month=&year=&wallet_id=&type=` | Xem danh sách giao dịch trong tháng | Có |
| GET | `/api/transactions/search?q=&page=` | Tìm giao dịch theo ghi chú hoặc danh mục, có phân trang | Có |
| POST | `/api/transactions` | Tạo giao dịch, `multipart/form-data`, ảnh (không bắt buộc) ở field `image` (≤ 5MB, JPG/PNG/WEBP) | Có |
| PUT | `/api/transactions/:id` | Cập nhật giao dịch | Có |
| DELETE | `/api/transactions/:id` | Xoá giao dịch, hoàn số dư ví, xoá file ảnh | Có |
| GET | `/api/wallets` | Xem danh sách ví | Có |
| POST | `/api/wallets` | Tạo ví | Có |
| POST | `/api/wallets/transfer` | Chuyển tiền giữa các ví | Có |
| GET | `/api/wallets/transfers?month=&year=` | Xem lịch sử chuyển tiền | Có |
| PUT | `/api/wallets/:id` | Cập nhật ví | Có |
| GET | `/api/budgets?month=&year=` | Xem ngân sách | Có |
| POST | `/api/budgets` | Tạo hoặc cập nhật ngân sách | Có |
| DELETE | `/api/budgets/:id` | Xoá ngân sách | Có |
| GET | `/api/analytics/summary?month=&year=&type=` | Thống kê theo danh mục | Có |
| GET | `/api/analytics/trend?month=&year=&months=` | Xu hướng thu chi nhiều tháng (2–12, mặc định 6) | Có |
| GET | `/api/categories?type=expense\|income` | Xem danh mục thu chi | Có |

Khi thêm route mới, mount trong `src/app.js`, đặt trước phần xử lý 404.

## Cấu trúc thư mục

```text
src/
├── app.js            # Khởi tạo Express, mount route, xử lý lỗi
├── config/db.js      # Pool kết nối MySQL
├── controllers/      # Xử lý từng API
├── middlewares/      # auth (JWT), upload (multer)
├── routes/           # Khai báo đường dẫn
└── utils/            # AppError, câu query dùng chung
test/                 # Test tự động bằng node:test
test-support/         # Helper dùng chung cho test API
scripts/              # run-sql.js, dev-token.js, seed-demo.js
public/uploads/       # Ảnh upload (không commit)
```
