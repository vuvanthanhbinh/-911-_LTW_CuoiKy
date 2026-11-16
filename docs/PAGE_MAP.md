# Bản đồ trang (frontend → backend → database)

**Quy ước tên file.** Frontend: `client/src/pages/<nhóm>/<Tên>Page.jsx`, component dùng chung trong `client/src/components/`, hook trong `client/src/hooks/`. Backend: mỗi nhóm có 1 file route `server/src/routes/<tên>.routes.js` và 1 file controller `server/src/controllers/<tên>.controller.js`.

| Trang | Route | File frontend (page + component chính) | Hook / Redux | API | Route + controller backend | Bảng / View SQL | Vai trò | Mã chính |
|---|---|---|---|---|---|---|---|---|
| Đăng nhập | /login | pages/auth/LoginPage.jsx | context/AuthContext.jsx | POST /api/auth/login | routes/auth.routes.js, controllers/auth.controller.js | users, sessions | Khách | 200, 401, 403, 429 |
| Đăng ký | /register | pages/auth/RegisterPage.jsx | – | POST /api/auth/register | auth.routes.js, auth.controller.js | users | Khách | 201, 400, 409 |
| Cửa hàng công khai | /catalog | pages/catalog/CatalogPage.jsx | hooks/useFetch.js, useDebounce.js | GET /api/catalog | routes/catalog.routes.js, controllers/catalog.controller.js | products, categories | Khách | 200 |
| Tổng quan | /dashboard | pages/dashboard/DashboardPage.jsx; components/charts/RevenueChart.jsx, KpiCard.jsx, Range.jsx | hooks/useFetch.js | GET /api/stats | routes/stats.routes.js, controllers/stats.controller.js | orders, order_items, v_top_products, v_order_summary | Nhân viên, Admin | 200, 401 |
| Sản phẩm | /products | pages/products/ProductsPage.jsx, ProductCard.jsx; components/FormModal.jsx, SearchBox.jsx, ActionMenu.jsx | hooks/useInfinite.js, useAction.js, useConfirm.jsx | GET/POST/PUT/DELETE /api/products | routes/products.routes.js, controllers/products.controller.js | products, categories | Nhân viên (không xóa), Admin | 200, 201, 400, 409 |
| Chi tiết sản phẩm | /products/:id | pages/products/ProductDetailPage.jsx | hooks/useFetch.js | GET /api/products/:id | products.routes.js, products.controller.js | products, categories | Nhân viên, Admin | 200, 404 |
| Danh mục | /categories | pages/categories/CategoriesPage.jsx; components/DataTable.jsx, ListFilters.jsx, Pagination.jsx | hooks/useListQuery.js | GET/POST/PUT/DELETE /api/categories | routes/categories.routes.js, controllers/categories.controller.js | categories, products | Nhân viên (không xóa), Admin | 200, 201, 409 |
| Đơn hàng | /orders | pages/orders/OrdersPage.jsx; components/DataTable.jsx | hooks/useListQuery.js, useAction.js | GET /api/orders, GET /api/orders/export, PUT /api/orders/:id/status | routes/orders.routes.js, controllers/orders.controller.js | orders, order_items, order_status_history, products | Nhân viên, Admin | 200, 400, 404 |
| Tạo đơn | /orders/new | pages/orders/OrderCreatePage.jsx | store/cartSlice.js (Redux), hooks/useFetch.js | GET /api/lookup, POST /api/orders | catalog.routes.js + catalog.controller.js (lookup); orders.routes.js, orders.controller.js | orders, order_items, order_status_history, products | Nhân viên, Admin | 201, 400, 409 |
| Chi tiết đơn | /orders/:id | pages/orders/OrderDetailPage.jsx | hooks/useFetch.js | GET /api/orders/:id | orders.routes.js, orders.controller.js | orders, order_items, order_status_history | Nhân viên, Admin | 200, 404 |
| Khách hàng | /customers | pages/customers/CustomersPage.jsx; components/DataTable.jsx | hooks/useListQuery.js | GET/POST/PUT/DELETE /api/customers | routes/customers.routes.js, controllers/customers.controller.js | customers, orders | Nhân viên (không xóa), Admin | 200, 201, 409 |
| Chi tiết khách | /customers/:id | pages/customers/CustomerDetailPage.jsx | hooks/useFetch.js | GET /api/customers/:id | customers.routes.js, customers.controller.js | customers, orders | Nhân viên, Admin | 200, 404 |
| Phân tích | /analytics | pages/analytics/AnalyticsPage.jsx; components/charts/Donut.jsx, Bars.jsx, RevenueChart.jsx | hooks/useFetch.js | GET /api/stats | stats.routes.js, stats.controller.js | orders, order_items, categories | Admin | 200, 403 |
| Người dùng | /users | pages/users/UsersPage.jsx | hooks/useFetch.js | GET /api/users, PATCH /api/users/:id | routes/users.routes.js, controllers/users.controller.js | users | Admin | 200, 400, 403 |
| Cài đặt – Chung | /settings | pages/settings/SettingsPage.jsx; context/SettingsContext.jsx | useSettings | GET/PUT /api/settings | routes/settings.routes.js, controllers/settings.controller.js | settings | Admin | 200, 400, 403 |
| Cài đặt – Hồ sơ | /settings | pages/settings/SettingsPage.jsx | context/AuthContext.jsx | PUT /api/auth/profile | auth.routes.js, auth.controller.js | users | Admin | 200, 400 |
| Cài đặt – Bảo mật | /settings | pages/settings/SettingsPage.jsx | – | PUT /api/auth/password | auth.routes.js, auth.controller.js | users | Admin | 200, 400 |

## Chỉ chạy ở frontend (không gọi backend)
403 và 404 (pages/errors/ForbiddenPage.jsx, NotFoundPage.jsx); tab Thông báo và tab Giao diện trong SettingsPage.jsx (lưu localStorage qua context/SettingsContext.jsx).

## API không thuộc trang nào
- AuthContext (context/AuthContext.jsx): GET /api/auth/me, POST /api/auth/logout.
- Chuông thông báo (components/BellMenu.jsx): GET /api/alerts (sản phẩm sắp hết, đơn chờ xử lý) → stats.controller.js.
- Ô tìm kiếm gợi ý ở Header (components/Header.jsx, SearchBox.jsx): GET /api/suggest → catalog.controller.js.
- SettingsContext (context/SettingsContext.jsx): GET /api/settings, gọi từ components/Layout.jsx.
- Các ô chọn danh mục/khách/sản phẩm (components/FormModal.jsx, OrderCreatePage.jsx): GET /api/lookup.

## Chia 3 cụm cho 3 người
| Cụm | Trang | Frontend | Backend | Bảng SQL |
|---|---|---|---|---|
| A – Tài khoản, thống kê, cài đặt | Đăng nhập, Đăng ký, Tổng quan, Phân tích, Người dùng, Cài đặt | pages/auth/, pages/dashboard/, pages/analytics/, pages/users/, pages/settings/, components/charts/, context/ | auth, stats, users, settings (routes + controllers) | users, sessions, settings, v_top_products, v_order_summary, v_monthly_revenue |
| B – Sản phẩm, danh mục, khách hàng | Sản phẩm, Danh mục, Khách hàng, Cửa hàng công khai, các trang chi tiết | pages/products/, pages/categories/, pages/customers/, pages/catalog/ | products, categories, customers, catalog (routes + controllers) | products, categories, customers |
| C – Đơn hàng | Đơn hàng, Tạo đơn, Chi tiết đơn | pages/orders/, store/ | orders (routes + controllers) | orders, order_items, order_status_history |

Phần dùng chung (cả nhóm thống nhất trước khi sửa): `components/` (DataTable, FormModal, ActionMenu, SearchBox, Layout…), `hooks/`, `lib/`, `server/src/utils/`, `server/src/middleware/`, `server/src/config/db.js`.
