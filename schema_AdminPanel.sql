/* AdminPanel - schema SQL Server. Chay trong SSMS (F5). */
SET NOCOUNT ON;
IF DB_ID(N'AdminPanel') IS NULL CREATE DATABASE [AdminPanel];
GO
USE [AdminPanel];
GO
-- An toan: neu database da co bang cua du an thi dung, khong ghi de du lieu cu
IF OBJECT_ID(N'dbo.users') IS NOT NULL OR OBJECT_ID(N'dbo.products') IS NOT NULL OR OBJECT_ID(N'dbo.orders') IS NOT NULL
BEGIN
  RAISERROR(N'Database AdminPanel da co bang cu. Script dung lai de khong ghi de du lieu. Dung database moi (vd AdminPanelNew) hoac xoa bang cu.',16,1);
  SET NOEXEC ON;
END
GO
CREATE TABLE dbo.users(
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(100) NOT NULL,
  email NVARCHAR(150) NOT NULL CONSTRAINT UQ_users_email UNIQUE,
  password_hash NVARCHAR(100) NOT NULL,
  role NVARCHAR(10) NOT NULL CONSTRAINT CK_users_role CHECK (role IN (N'admin',N'staff')),
  status NVARCHAR(10) NOT NULL CONSTRAINT DF_users_status DEFAULT N'inactive' CONSTRAINT CK_users_status CHECK (status IN (N'active',N'inactive')),
  created_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_users_c DEFAULT SYSDATETIMEOFFSET(),
  updated_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_users_u DEFAULT SYSDATETIMEOFFSET());
CREATE TABLE dbo.categories(
  id INT IDENTITY(1,1) PRIMARY KEY,
  name NVARCHAR(100) NOT NULL CONSTRAINT UQ_categories_name UNIQUE,
  description NVARCHAR(300) NULL,
  icon NVARCHAR(30) NULL,
  status NVARCHAR(10) NOT NULL CONSTRAINT DF_cat_status DEFAULT N'active' CONSTRAINT CK_cat_status CHECK (status IN (N'active',N'inactive')),
  created_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_cat_c DEFAULT SYSDATETIMEOFFSET(),
  updated_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_cat_u DEFAULT SYSDATETIMEOFFSET());
CREATE TABLE dbo.products(
  id INT IDENTITY(1,1) PRIMARY KEY,
  sku NVARCHAR(30) NOT NULL CONSTRAINT UQ_products_sku UNIQUE,
  name NVARCHAR(150) NOT NULL,
  category_id INT NOT NULL CONSTRAINT FK_products_cat REFERENCES dbo.categories(id),
  price DECIMAL(12,2) NOT NULL CONSTRAINT CK_products_price CHECK (price >= 0),
  stock INT NOT NULL CONSTRAINT CK_products_stock CHECK (stock >= 0),
  status NVARCHAR(10) NOT NULL CONSTRAINT DF_prod_status DEFAULT N'active' CONSTRAINT CK_prod_status CHECK (status IN (N'active',N'inactive')),
  image_url NVARCHAR(300) NULL,
  description NVARCHAR(500) NULL,
  created_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_prod_c DEFAULT SYSDATETIMEOFFSET(),
  updated_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_prod_u DEFAULT SYSDATETIMEOFFSET());
CREATE TABLE dbo.customers(
  id INT IDENTITY(1,1) PRIMARY KEY,
  code NVARCHAR(20) NOT NULL CONSTRAINT UQ_customers_code UNIQUE,
  name NVARCHAR(100) NOT NULL,
  email NVARCHAR(150) NOT NULL CONSTRAINT UQ_customers_email UNIQUE,
  phone NVARCHAR(20) NULL,
  address NVARCHAR(250) NULL,
  status NVARCHAR(10) NOT NULL CONSTRAINT DF_cus_status DEFAULT N'active' CONSTRAINT CK_cus_status CHECK (status IN (N'active',N'inactive')),
  created_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_cus_c DEFAULT SYSDATETIMEOFFSET(),
  updated_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_cus_u DEFAULT SYSDATETIMEOFFSET());
CREATE TABLE dbo.orders(
  id INT IDENTITY(1,1) PRIMARY KEY,
  code NVARCHAR(20) NOT NULL CONSTRAINT UQ_orders_code UNIQUE,
  customer_id INT NOT NULL CONSTRAINT FK_orders_cus REFERENCES dbo.customers(id),
  created_by INT NULL CONSTRAINT FK_orders_user REFERENCES dbo.users(id),
  status NVARCHAR(12) NOT NULL CONSTRAINT DF_ord_status DEFAULT N'pending' CONSTRAINT CK_ord_status CHECK (status IN (N'pending',N'paid',N'shipped',N'delivered',N'cancelled')),
  payment_method NVARCHAR(10) NOT NULL CONSTRAINT CK_ord_pay CHECK (payment_method IN (N'card',N'cash',N'transfer')),
  total DECIMAL(14,2) NOT NULL CONSTRAINT CK_ord_total CHECK (total >= 0),
  note NVARCHAR(300) NULL,
  created_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_ord_c DEFAULT SYSDATETIMEOFFSET(),
  updated_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_ord_u DEFAULT SYSDATETIMEOFFSET());
CREATE TABLE dbo.order_items(
  id INT IDENTITY(1,1) PRIMARY KEY,
  order_id INT NOT NULL CONSTRAINT FK_oi_order REFERENCES dbo.orders(id) ON DELETE CASCADE,
  product_id INT NOT NULL CONSTRAINT FK_oi_prod REFERENCES dbo.products(id),
  quantity INT NOT NULL CONSTRAINT CK_oi_qty CHECK (quantity > 0),
  unit_price DECIMAL(12,2) NOT NULL CONSTRAINT CK_oi_price CHECK (unit_price >= 0),
  line_total DECIMAL(14,2) NOT NULL);
CREATE TABLE dbo.order_status_history(
  id INT IDENTITY(1,1) PRIMARY KEY,
  order_id INT NOT NULL CONSTRAINT FK_osh_order REFERENCES dbo.orders(id) ON DELETE CASCADE,
  status NVARCHAR(12) NOT NULL CONSTRAINT CK_osh_status CHECK (status IN (N'pending',N'paid',N'shipped',N'delivered',N'cancelled')),
  changed_by INT NULL CONSTRAINT FK_osh_user REFERENCES dbo.users(id),
  changed_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_osh_c DEFAULT SYSDATETIMEOFFSET());
CREATE TABLE dbo.settings(
  [key] NVARCHAR(100) NOT NULL PRIMARY KEY,
  value NVARCHAR(500) NULL,
  updated_at DATETIMEOFFSET NOT NULL CONSTRAINT DF_set_u DEFAULT SYSDATETIMEOFFSET());
-- Bang sessions do connect-session-sequelize tu tao (store.sync()) khi server chay.
GO
CREATE INDEX IX_products_category ON dbo.products(category_id);
CREATE INDEX IX_products_status ON dbo.products(status, stock);
CREATE INDEX IX_orders_customer ON dbo.orders(customer_id);
CREATE INDEX IX_orders_status_created ON dbo.orders(status, created_at);
CREATE INDEX IX_oi_order ON dbo.order_items(order_id);
CREATE INDEX IX_oi_product ON dbo.order_items(product_id);
CREATE INDEX IX_osh_order ON dbo.order_status_history(order_id);
GO
CREATE VIEW dbo.v_order_summary AS
SELECT o.id, o.code, o.status, o.payment_method, o.total, o.created_at, c.name AS customer_name,
       (SELECT COUNT(*) FROM dbo.order_items i WHERE i.order_id = o.id) AS item_count
FROM dbo.orders o JOIN dbo.customers c ON c.id = o.customer_id;
GO
CREATE VIEW dbo.v_monthly_revenue AS
SELECT YEAR(created_at) AS yr, MONTH(created_at) AS mth, COUNT(*) AS order_count, SUM(total) AS revenue
FROM dbo.orders WHERE status <> N'cancelled' GROUP BY YEAR(created_at), MONTH(created_at);
GO
CREATE VIEW dbo.v_top_products AS
SELECT p.id, p.sku, p.name, SUM(i.quantity) AS sold, SUM(i.line_total) AS revenue
FROM dbo.order_items i JOIN dbo.products p ON p.id = i.product_id
JOIN dbo.orders o ON o.id = i.order_id AND o.status <> N'cancelled'
GROUP BY p.id, p.sku, p.name;
GO
SET NOEXEC OFF;
GO
