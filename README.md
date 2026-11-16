# AdminPanel – Quản lý Sản phẩm & Đơn hàng

React + Vite + Tailwind + Redux Toolkit (client) · Express 5 + Sequelize (mssql) + session (server) · SQL Server.

## 1. Yêu cầu môi trường
Node.js 18+, SQL Server (Express được), SSMS, VS Code (extension SQL Server mssql).

## 2. Cách chạy
**Bước 1 – Database (SSMS):** mở và chạy `schema_AdminPanel.sql` (tạo database `AdminPanel`, 8 bảng, index, 3 view), rồi `seed.sql` (chạy lại được nhiều lần, cuối file có SELECT đếm số dòng).
Nếu database cũ đã có bảng trùng tên, schema dừng và báo lỗi (không ghi đè). Khi đó đổi tên database ở đầu cả hai file (ví dụ `AdminPanelNew`) và đặt `DB_NAME` tương ứng.

**Bước 2 – Server:** `cd server`, copy `.env.example` thành `.env`, điền `DB_PASSWORD`, rồi `npm install` và `npm start` (cổng 5000). Server tự tạo bảng `sessions` khi chạy.

**Bước 3 – Client:** `cd client`, `npm install`, `npm run dev`, mở http://localhost:5173 (Vite proxy `/api` sang cổng 5000).

## 3. Biến môi trường (server/.env)
PORT, CLIENT_URL, SESSION_SECRET, DB_SERVER (hoặc DB_HOST), DB_INSTANCE, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD (hoặc DB_PASS). Khi có DB_INSTANCE thì bỏ qua DB_PORT. Kết nối dùng `trustServerCertificate`, `encrypt=false` cho môi trường local.

## 4. Tài khoản demo
admin@adminpanel.com / Admin@123 · staff1@adminpanel.com, staff2@adminpanel.com / Staff@123

## 5. Phân quyền
| Chức năng | Khách | Nhân viên (staff) | Admin |
|---|---|---|---|
| Xem /catalog (sản phẩm Active) | ✔ | ✔ | ✔ |
| Sản phẩm, Danh mục, Khách hàng, Đơn hàng (xem, thêm, sửa, tạo đơn, đổi trạng thái) | ✘ | ✔ | ✔ |
| Xóa sản phẩm, danh mục, khách hàng | ✘ | ✘ | ✔ |
| Phân tích, Người dùng, **toàn bộ trang Cài đặt** | ✘ | ✘ | ✔ |
Tự đăng ký tạo tài khoản staff `inactive`; Admin kích hoạt ở trang Người dùng. Quyền được kiểm tra ở API (`server/src/middleware/auth.js`) và ở route (`client/src/components/ProtectedRoute.jsx`).

## 6. Danh sách API (tiền tố /api)
- Auth: POST auth/login, auth/logout, auth/register; GET auth/me; PUT auth/profile, auth/password
- Danh sách (tham số `q`, `status`, `sort`, `dir`, `page`, `limit`): GET products, categories, customers, orders. Tìm kiếm không phân biệt hoa thường và dấu tiếng Việt.
- Sản phẩm: GET/PUT products/:id, POST products (có `image_url`, có thể để trống), DELETE products/:id (Admin)
- Danh mục: POST categories, PUT/DELETE categories/:id (xóa: Admin, còn sản phẩm trả 409)
- Khách hàng: GET/PUT customers/:id, POST customers, DELETE customers/:id (Admin)
- Đơn hàng: POST orders (transaction, trừ kho, 409 nếu thiếu hàng), GET orders/:id, PUT orders/:id/status, GET orders/export (CSV)
- Khác: GET lookup, GET suggest (gợi ý tìm sản phẩm), GET alerts (chuông thông báo), GET stats, GET catalog (công khai), GET/PATCH users (Admin), GET settings, PUT settings (Admin)

## 7. ERD
```mermaid
erDiagram
  users ||--o{ orders : "created_by"
  users ||--o{ order_status_history : "changed_by"
  categories ||--o{ products : has
  customers ||--o{ orders : places
  orders ||--|{ order_items : contains
  products ||--o{ order_items : "snapshot giá"
  orders ||--|{ order_status_history : tracks
```
Bảng `settings` (key-value) và `sessions` (tự tạo) đứng riêng.

## 8. Bản đồ trang
Xem `docs/PAGE_MAP.md` (đủ 9 cột, trang chỉ chạy ở frontend, API dùng chung, và cách chia 3 cụm cho 3 người).

## 9. Kết nối SSMS / VS Code
1. SSMS: chuột phải server → Properties → Security → chọn **SQL Server and Windows Authentication mode**, khởi động lại dịch vụ SQL Server.
2. Bật `sa`: Security → Logins → sa → Properties → đặt mật khẩu, Status: Login = Enabled.
3. SQL Server Configuration Manager: bật TCP/IP và chạy dịch vụ **SQL Server Browser** (bắt buộc nếu dùng DB_INSTANCE).
4. Chuỗi kết nối mẫu: `Server=LAPTOP-0SK4TPC1\SQLEXPRESS;Database=AdminPanel;User Id=sa;Password=***;TrustServerCertificate=True;Encrypt=False`

| Lỗi | Cách xử lý |
|---|---|
| Login failed for user 'sa' | Chưa bật Mixed Mode / sa bị Disabled / sai mật khẩu |
| Lỗi chứng chỉ (self-signed certificate) | Giữ `trustServerCertificate`, `encrypt=false` (đã có trong server) |
| Timeout / Could not connect | Bật TCP/IP, mở cổng 1433, chạy SQL Server Browser, kiểm tra DB_INSTANCE |
| Cannot open database "AdminPanel" | Chưa chạy schema, hoặc sai DB_NAME |

## 10. Deploy
Database dùng **Azure SQL** (Railway, Aiven không có SQL Server): chạy hai file SQL trên Azure SQL, đặt `DB_SERVER=<tên>.database.windows.net`, bỏ `DB_INSTANCE`, bật `encrypt=true` trong `server/index.js`. Server deploy lên Render hoặc Azure App Service; client `npm run build` rồi đưa `dist/` lên Netlify/Vercel và trỏ `/api` về server, với cookie `secure` + `sameSite=none` nếu khác domain.

## 11. Giả định
- Giá sản phẩm trong seed theo VND (30.000 ₫ đến 3.000.000 ₫). Tiền tệ ở Cài đặt chỉ đổi cách hiển thị, không quy đổi tỷ giá.
- Ngôn ngữ ở Cài đặt chỉ đổi tên menu và tiêu đề trang; nội dung còn lại luôn là tiếng Việt.
- Không dùng JWT (dùng session). Không dùng express-validator và Multer: kiểm tra dữ liệu viết tay, ảnh sản phẩm lưu dạng link (`image_url`).
- Redux Toolkit dùng cho giỏ hàng khi tạo đơn; danh sách đơn hàng dùng hook `useListQuery`.

## 12. Cấu trúc thư mục
```
server/
  index.js                      khởi động, kết nối DB
  src/app.js                    cấu hình Express, session, CSRF
  src/config/db.js              kết nối Sequelize (mssql), hàm q/run
  src/middleware/               auth.js (auth, authorize), csrf.js, errorHandler.js
  src/utils/                    http.js (lỗi, whitelist, guard), list.js (tìm kiếm/sắp xếp/phân trang)
  src/routes/                   1 file route cho mỗi nhóm API + index.js
  src/controllers/              1 file controller cho mỗi nhóm API
client/src/
  App.jsx, main.jsx             khai báo route (tải trang theo nhu cầu)
  pages/<nhóm>/<Tên>Page.jsx    mỗi trang một file
  components/                   thành phần dùng chung (DataTable, FormModal, ActionMenu, SearchBox, Layout…)
  components/charts/            RevenueChart, Donut, Bars
  context/                      AuthContext, SettingsContext, ToastContext
  hooks/                        useFetch, useInfinite, useListQuery, useAction, useConfirm, useDebounce, useClickOutside
  store/                        Redux Toolkit (giỏ hàng)
  lib/                          api.js (axios), format.js (tiền, ngày), labels.js (nhãn tiếng Việt)
docs/PAGE_MAP.md                bản đồ trang và cách chia 3 cụm
```

## 13. Checklist đối chiếu yêu cầu
1. Công nghệ: `server/package.json`, `client/package.json`.
2. Session, CSRF, helmet, rate limit, bcrypt: `server/src/app.js`, `server/src/middleware/csrf.js`, `server/src/routes/auth.routes.js`, `server/src/controllers/auth.controller.js`.
3. Phân quyền: `server/src/middleware/auth.js`, `client/src/components/ProtectedRoute.jsx`.
4. Giao diện, theme, chuông, tìm kiếm gợi ý: `client/src/components/Layout.jsx`, `Header.jsx`, `BellMenu.jsx`, `SearchBox.jsx`, `context/SettingsContext.jsx`.
5. Biểu đồ monotone + gradient: `client/src/components/charts/RevenueChart.jsx`; điền 0: `server/src/controllers/stats.controller.js`.
6. Settings Language/Currency: `context/SettingsContext.jsx`, `lib/format.js`, `pages/settings/SettingsPage.jsx`.
7. Nghiệp vụ đơn hàng: `server/src/controllers/orders.controller.js`.
8. Database: `schema_AdminPanel.sql`, `seed.sql`.
9. PAGE_MAP: `docs/PAGE_MAP.md`.
