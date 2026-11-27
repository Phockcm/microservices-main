-- ============================================================================
-- CÁC SERVICE MỞ RỘNG (Ports 8083, 8084, 8085) — MySQL (XAMPP / phpMyAdmin)
-- Đầy đủ 5-6 bản ghi mẫu cho mỗi bảng theo yêu cầu Lab 03
-- ============================================================================

CREATE DATABASE IF NOT EXISTS assignment_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE assignment_db;

CREATE TABLE IF NOT EXISTS assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    delivery_id BIGINT NOT NULL,
    tracking_code VARCHAR(40) NOT NULL,
    driver_id BIGINT NOT NULL,
    driver_name VARCHAR(120),
    assigned_at VARCHAR(30),
    status VARCHAR(25) NOT NULL DEFAULT 'PICKED_UP' COMMENT 'ASSIGNED, PICKED_UP, COMPLETED, FAILED',
    note VARCHAR(255)
);

CREATE DATABASE IF NOT EXISTS customer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE customer_db;

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(120),
    default_address VARCHAR(255),
    type VARCHAR(25) NOT NULL DEFAULT 'SHOP' COMMENT 'INDIVIDUAL, SHOP, ENTERPRISE'
);

INSERT INTO customers (name, phone, email, default_address, type) VALUES
('Shop Công Nghệ K-Tech', '0909111222', 'ktech@shop.vn', '120 Nguyễn Thị Minh Khai, Q.3, TP.HCM', 'SHOP'),
('Thời Trang Mây', '0918222333', 'mayfashion@shop.vn', '88 Nguyễn Trãi, Q.1, TP.HCM', 'SHOP'),
('Hiệu Sách Minh Khai', '0903444555', 'books@minhkhai.vn', '249 Nguyễn Thị Minh Khai, Q.1, TP.HCM', 'ENTERPRISE'),
('Cà Phê Rang Xay Tây Nguyên', '0905123789', 'order@taynguyencoffee.vn', '62 Điện Biên Phủ, Bình Thạnh, TP.HCM', 'ENTERPRISE'),
('Gia Dụng Thông Minh VinaHome', '0932654987', 'cskh@vinahome.vn', '19 Phan Văn Trị, Gò Vấp, TP.HCM', 'SHOP'),
('Nguyễn Thị Lan Anh', '0977888999', 'lananh.nguyen@gmail.com', '55 Hoàng Diệu, Q.4, TP.HCM', 'INDIVIDUAL')
ON DUPLICATE KEY UPDATE name = VALUES(name);

CREATE DATABASE IF NOT EXISTS payment_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE payment_db;

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    delivery_id BIGINT NOT NULL,
    tracking_code VARCHAR(40) NOT NULL,
    shipping_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    cod_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    method VARCHAR(30) NOT NULL DEFAULT 'COD' COMMENT 'COD, BANK_TRANSFER, EWALLET',
    status VARCHAR(25) NOT NULL DEFAULT 'UNPAID' COMMENT 'UNPAID, PENDING_COLLECT, SETTLED'
);

INSERT INTO payments (delivery_id, tracking_code, shipping_fee, cod_amount, method, status) VALUES
(1, 'A1-2026-001', 35000.00, 1250000.00, 'COD', 'PENDING_COLLECT'),
(2, 'A1-2026-002', 22000.00, 680000.00, 'COD', 'UNPAID'),
(3, 'A1-2026-003', 28000.00, 0.00, 'BANK_TRANSFER', 'SETTLED'),
(4, 'A1-2026-004', 50000.00, 950000.00, 'COD', 'UNPAID'),
(5, 'A1-2026-005', 38000.00, 1490000.00, 'COD', 'PENDING_COLLECT');
