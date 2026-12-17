# PLAN — A1 Express Logistics (Microservices Platform)

## 1. Tổng quan dự án
- **Tên dự án:** A1 Express Logistics — Hệ thống Quản lý Vận chuyển & Giao hàng
- **Mục đích:** Quản lý trọn vòng đời vận đơn giao hàng từ lúc khách hàng/shop tạo đơn, tự động điều phối tài xế, theo dõi hành trình 4 chặng đến đối soát cước phí & tiền thu hộ COD.
- **Đối tượng sử dụng:** Khách hàng / Chủ shop gửi hàng (`Client`), Nhân viên điều phối (`Staff`), Quản trị viên hệ thống (`Admin`).

## 2. Công nghệ sử dụng (Tech Stack)
- **Frontend:** React 19, Vite, React Router DOM, Axios, CSS Custom Properties (Ocean Blue Logistics UI + Dark/Light Mode).
- **Backend:** Java 21 (target 17), Spring Boot 3.4.3, Spring Web, Spring Data JPA, Jakarta Validation, `RestClient`, Spring AMQP (RabbitMQ JSON), `@Async`, `@Scheduled`, SLF4J/Logback.
- **Database:** MySQL (XAMPP — 1 server, 5 database độc lập cho 5 microservices).
- **Message Broker:** RabbitMQ Server (`5672` / Management UI `15672`).
- **Authentication:** Mock Authentication tập trung tại `frontend/src/services/authService.js` (`Admin`, `Staff`, `Client`).

## 3. Cấu trúc thư mục
```text
e:\do an web\web 3\
├── backend/
│   ├── driver-service/       # Port 8081 — Quản lý tài xế & phương tiện (driver_db)
│   ├── delivery-service/     # Port 8082 — Quản lý vận đơn, tracking & @Scheduled (delivery_db)
│   ├── assignment-service/   # Port 8083 — Điều phối & phân công tài xế (assignment_db)
│   ├── customer-service/     # Port 8084 — Danh bạ khách hàng / Shop (customer_db)
│   └── payment-service/      # Port 8085 — Cước phí & đối soát COD (payment_db)
├── database/
│   └── mysql-xampp/          # Script SQL schema + seed data và migrate.mjs
├── frontend/                 # Port 5173 — React Vite (ClientPortal, AdminDashboard, LoginPage)
├── docs/                     # Báo cáo, Postman Collection, file Excel kiểm thử & Word V2
├── dev-all.ps1               # Chạy toàn bộ hệ thống bằng 1 lệnh (npm run dev)
├── start-all.ps1             # Khởi động nền từng dịch vụ
├── stop-all.ps1              # Dừng toàn bộ dịch vụ
├── package.json              # Scripts gốc (dev, migrate, build, start, stop)
└── PLAN.md                   # Kế hoạch kiến trúc & danh sách kiểm thử
```

## 4. Thiết kế Database Schema (5 Database độc lập)
1. **`driver_db` (`driver-service :8081`)**
   - `vehicles(id, license_plate UNIQUE, vehicle_type, brand, capacity_kg, created_at)`
   - `drivers(id, full_name, phone UNIQUE, license_plate, vehicle_type, area, status, vehicle_id FK, created_at)`
2. **`delivery_db` (`delivery-service :8082`)**
   - `deliveries(id, customer_id, tracking_code UNIQUE, sender_name, sender_phone, pickup_address, receiver_name, receiver_phone, delivery_address, package_desc, weight_kg, service_type, shipping_fee, cod_amount, status, created_at)`
   - `tracking_histories(id, delivery_id FK, status, location, note, updated_at)`
3. **`assignment_db` (`assignment-service :8083`)**
   - `assignments(id, delivery_id, tracking_code, driver_id, driver_name, assigned_at, status, note)`
4. **`customer_db` (`customer-service :8084`)**
   - `customers(id, name, phone UNIQUE, email, default_address, type)`
5. **`payment_db` (`payment-service :8085`)**
   - `payments(id, delivery_id, tracking_code, shipping_fee, cod_amount, method, status)`

## 5. Luồng giao tiếp liên Microservices
- **Đồng bộ (`RestClient`):**
  - `delivery-service` → `customer-service` (xác thực & lấy thông tin khách hàng/địa chỉ lấy hàng).
  - `assignment-service` → `driver-service` & `delivery-service` (kiểm tra tài xế rảnh và trạng thái đơn).
- **Bất đồng bộ (`RabbitMQ` JSON):**
  - `delivery.created` (`delivery.exchange`) → `assignment-service` (tạo phiếu phân công) & `payment-service` (khởi tạo giao dịch COD).
  - `delivery.completed` (`assignment.exchange`) → `delivery-service` (chuyển đơn sang `DELIVERED` + ghi tracking) & `driver-service` (giải phóng tài xế về `AVAILABLE`).

## 6. Danh sách tác vụ thực thi & kiểm thử
- [x] **Bước 1:** Lập kế hoạch `PLAN.md` (cấu trúc thư mục, schema 5 DB, kiến trúc dịch vụ).
- [x] **Bước 2:** Kiểm tra `.env`, `.env.example`, dependencies và khởi động MySQL + RabbitMQ.
- [x] **Bước 3:** Chạy `npm run migrate` nạp đủ 5 database + dữ liệu mẫu; biên dịch & khởi chạy 5 backend microservices (`8081–8085`).
- [x] **Bước 4:** Build production Frontend (`npm run build`) và khởi chạy Vite dev server (`5173`).
- [x] **Bước 5:** Kiểm thử trực quan trên trình duyệt (Client Portal, Tra cứu vận đơn, Dark/Light mode, Login Mock Auth, Admin Console, Service Health 5/5 UP) và sửa toàn bộ lỗi layout/responsive (navbar, bảng, lưới KPI/Feature).
