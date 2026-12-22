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

Gửi kèm header `Authorization: Bearer <token>` cho mọi API.

## Kết nối từ app Android

- Emulator: `http://10.0.2.2:5000/api/` (đã cấu hình sẵn trong `ApiClient.java`).
- Điện thoại thật: điện thoại và máy tính dùng chung Wi-Fi, nhập IP của máy tính ở dòng “Máy chủ” trên màn Đăng nhập, hoặc Tab Cá nhân → Địa chỉ máy chủ.
- Ảnh upload lưu ở `public/uploads/`, truy cập qua `http://<host>:5000/uploads/<tên file>`.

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
| POST | `/api/auth/avatar` | Tải ảnh đại diện lên | Có |
| GET | `/api/transactions` | Xem danh sách giao dịch | Có |
| GET | `/api/transactions/search` | Tìm kiếm giao dịch | Có |
| POST | `/api/transactions` | Tạo giao dịch, có thể kèm ảnh | Có |
| PUT | `/api/transactions/:id` | Cập nhật giao dịch | Có |
| DELETE | `/api/transactions/:id` | Xóa giao dịch | Có |
| GET | `/api/wallets` | Xem danh sách ví | Có |
| POST | `/api/wallets` | Tạo ví | Có |
| POST | `/api/wallets/transfer` | Chuyển tiền giữa các ví | Có |
| GET | `/api/wallets/transfers` | Xem lịch sử chuyển tiền | Có |
| PUT | `/api/wallets/:id` | Cập nhật ví | Có |
| GET | `/api/budgets` | Xem ngân sách | Có |
| POST | `/api/budgets` | Tạo hoặc cập nhật ngân sách | Có |
| DELETE | `/api/budgets/:id` | Xóa ngân sách | Có |
| GET | `/api/analytics/summary` | Xem thống kê tổng quan | Có |
| GET | `/api/analytics/trend` | Xem xu hướng thu chi | Có |
| GET | `/api/categories` | Xem danh mục thu chi | Có |

Khi thêm route mới, mount trong `src/app.js` ở chỗ comment giữ chỗ sẵn.

## Cấu trúc thư mục

```text
src/
├── app.js            # Khởi tạo Express, mount route, xử lý lỗi
├── config/db.js      # Pool kết nối MySQL
├── controllers/      # Xử lý từng API
├── middlewares/      # auth (JWT), upload (multer)
├── routes/           # Khai báo đường dẫn
└── utils/            # AppError, câu query dùng chung
scripts/              # run-sql.js, dev-token.js
public/uploads/       # Ảnh upload (không commit)
```
