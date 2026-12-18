# A1 Express Logistics — Hệ thống Quản lý Vận chuyển & Giao hàng

## 1. Thông tin sinh viên & Đề tài
- **Họ tên:** Châu Minh Khoa
- **MSSV:** `2124110096`
- **Đề tài:** Hệ thống Quản lý Vận chuyển & Giao hàng (**A1 Express Logistics**)
- **Giai đoạn** Lab 06 · [Kiến trúc, cách kiểm thử và trả lời câu hỏi](docs/Lab06.md)

---

## 2. Danh sách Business Microservices, Port & Database

Sử dụng chung 1 Database Server (**MySQL XAMPP**), mỗi Microservice quản lý **1 Database riêng biệt**:

| STT | Microservice | Port | Database | Chức năng phụ trách |
| :-: | :--- | :-: | :--- | :--- |
| 1 | `driver-service` | `8081` | `driver_db` | Quản lý tài xế (`drivers`), phương tiện (`vehicles`), giải phóng trạng thái qua RabbitMQ |
| 2 | `delivery-service` | `8082` | `delivery_db` | Quản lý vận đơn (`deliveries`), lịch sử tracking (`tracking_histories`), `@Scheduled`, gửi sự kiện RabbitMQ & gọi `CustomerClient` |
| 3 | `assignment-service` | `8083` | `assignment_db` | Điều phối & phân công tài xế (`assignments`), kết hợp `RestClient` + `RabbitMQ` (Producer & Consumer) |
| 4 | `customer-service` | `8084` | `customer_db` | Quản lý danh bạ khách hàng / Shop gửi hàng (`customers`) |
| 5 | `payment-service` | `8085` | `payment_db` | Quản lý cước phí, tiền thu hộ COD (`payments`), tự động tạo giao dịch qua RabbitMQ |

---

## 3. Công nghệ sử dụng
- **Backend:** Java 17, Spring Boot 3.4.3, Spring Web, Spring Data JPA, Jakarta Validation, `RestClient` (đồng bộ), Spring AMQP / RabbitMQ (bất đồng bộ JSON `Jackson2JsonMessageConverter`), `@Async`, `@Scheduled`, SLF4J/Logback (`logs/*.log`), `spring-dotenv`.
- **Database & Broker:** MySQL (XAMPP / phpMyAdmin), RabbitMQ Server (Port `5672`, Management UI `15672`).
- **Frontend:** React 19, Vite (JSX), Axios (`.env`), React Router DOM (`ClientLayout`, `AdminLayout`), Mock Authentication (`src/services/authService.js`).

---

## 4. Các chức năng & Quy trình nghiệp vụ đã hoàn thành

### Chức năng CRUD & Giao diện
- **Client Portal (`/`):** Tra cứu hành trình 4 chặng theo mã vận đơn, chọn khách hàng/shop từ `customer-service`, ước tính cước phí trực tuyến, tạo đơn vận chuyển mới, xem lịch sử đơn.
- **Admin Console (`/admin`):** Kiểm tra trạng thái 5 Microservices, CRUD đầy đủ cho Đơn vận chuyển (`:8082`), Tài xế (`:8081`), Phân công giao hàng (`:8083`), Khách hàng (`:8084`), Đối soát COD (`:8085`); hỗ trợ tìm kiếm, lọc trạng thái và ràng buộc nghiệp vụ (không xóa đơn `DELIVERED`, không xóa tài xế `BUSY`).
- **Mock Authentication (`/login`):** Giả lập tài khoản (`Admin`, `Staff`, `Client`) tập trung tại `frontend/src/services/authService.js`.

### 2 Quy trình nghiệp vụ liên Microservices (Kết hợp `RestClient` + `RabbitMQ`)
1. **Quy trình 1 – Tạo đơn vận chuyển mới (`POST /api/deliveries`):**
   - `delivery-service` dùng **`RestClient`** (`CustomerClient`) gọi `customer-service` kiểm tra thông tin khách hàng/địa chỉ lấy hàng, lưu vận đơn + `TrackingHistory` (`@Transactional`).
   - Sau đó phát sự kiện `DeliveryCreatedEvent` (JSON) qua **`RabbitMQ`** (`delivery.exchange` → `delivery.created`) tới `assignment-service` (tạo phiếu phân công tự động) và `payment-service` (khởi tạo giao dịch COD).
2. **Quy trình 2 – Hoàn thành giao hàng (`PATCH /api/assignments/{id}/complete`):**
   - `assignment-service` dùng **`RestClient`** (`DeliveryClient`) kiểm tra vận đơn, cập nhật phân công sang `COMPLETED`.
   - Sau đó phát sự kiện `AssignmentCompletedEvent` qua **`RabbitMQ`** (`assignment.exchange` → `delivery.completed`) để `delivery-service` cập nhật đơn sang `DELIVERED` + ghi lịch sử tracking và `driver-service` giải phóng tài xế về `AVAILABLE`.

---

## 5. Hướng dẫn chạy dự án

1. **Nạp Database (MySQL XAMPP):** Bật MySQL trong XAMPP Control Panel và chạy `npm run migrate` tại thư mục gốc.
2. **Bật RabbitMQ Server:** Đảm bảo RabbitMQ đang chạy tại `localhost:5672` (UI quản trị `http://localhost:15672`).
3. **Cài frontend** bằng `npm --prefix frontend ci` nếu chưa có thư viện.
4. **Chạy toàn hệ thống** bằng `npm run dev` từ thư mục gốc trên máy Windows đã cấu hình đường dẫn trong `dev-all.ps1`. Mở http://localhost:5173 sau khi các dịch vụ đã đăng ký với [Eureka](http://localhost:8761).

Khi chạy thủ công, vào từng thư mục con tương ứng trong `backend/` và chạy `mvn spring-boot:run` ở các terminal riêng. Bật `discovery-server` (8761) và `config-server` (8888) trước, tiếp theo là 5 dịch vụ nghiệp vụ, sau cùng là `api-gateway` (8080). Chạy `npm run dev:frontend` từ thư mục gốc. Frontend dùng chung `VITE_API_URL=http://localhost:8080/api`.
