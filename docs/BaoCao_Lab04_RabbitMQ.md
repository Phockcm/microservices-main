# BÁO CÁO THIẾT KẾ & KIỂM THỬ — LAB 04 (RABBITMQ ASYNC MICROSERVICES)

- **Sinh viên:** Châu Minh Khoa — **MSSV:** 2124110096
- **Đề tài:** Hệ thống Quản lý Vận chuyển & Giao hàng (**A1 Express Logistics**)

---

## 1. Bảng xác định thành phần giao tiếp bất đồng bộ (Lab 04 – Câu D.2)

| Thành phần | Nội dung triển khai trong dự án |
| :--- | :--- |
| **Nghiệp vụ** | Tự động tiếp nhận yêu cầu phân công giao hàng ngay khi đơn vận chuyển mới được tạo |
| **Producer** | `delivery-service` (Port `8082`) — `DeliveryEventProducer.java` |
| **Consumer** | `assignment-service` (Port `8083`) — `DeliveryAssignmentConsumer.java` |
| **Exchange** | `delivery.exchange` (Loại: `DirectExchange`, durable = `true`) |
| **Queue** | `assignment.delivery.queue` (durable = `true`) *(và `email.queue` cho phần Câu C)* |
| **Binding** | Liên kết `assignment.delivery.queue` với `delivery.exchange` |
| **Routing Key** | `delivery.created` |
| **Message DTO** | `DeliveryCreatedEvent` (Java `record` JSON): `deliveryId`, `trackingCode`, `senderName`, `receiverName`, `deliveryAddress`, `serviceType`, `codAmount` |
| **Kết quả** | `assignment-service` kiểm tra hợp lệ dữ liệu, gọi `DriverClient` (RestClient) tìm tài xế `AVAILABLE` và tự động lưu bản ghi phân công (`ASSIGNED` hoặc `WAITING_DRIVER`) vào `assignment_db` |

---

## 2. Kịch bản kiểm thử 5 trường hợp (Lab 04 – Câu D.4)

| STT | Trường hợp kiểm thử | Cách thực hiện | Kết quả mong đợi |
| :-: | :--- | :--- | :--- |
| 1 | Consumer đang hoạt động | Bật RabbitMQ, `driver-service :8081`, `delivery-service :8082`, `assignment-service :8083`, `customer-service :8084`. Gửi `POST http://localhost:8082/api/deliveries` | `delivery-service` trả `201 Created` ngay lập tức; `assignment-service` nhận Message trên `assignment.delivery.queue` và tự tạo bản ghi trong `assignment_db` |
| 2 | Consumer tạm ngừng hoạt động | Mở `assignment-service/application.properties`, bỏ comment `spring.rabbitmq.listener.simple.auto-startup=false`, khởi động lại `assignment-service`, gửi tiếp 3 đơn mới | `delivery-service` vẫn tạo đơn thành công; vào `http://localhost:15672` → Queue `assignment.delivery.queue` thấy `Ready = 3`, `Consumers = 0` |
| 3 | Consumer hoạt động trở lại | Comment lại `auto-startup=false` và khởi động lại `assignment-service` | Consumer tự động tiêu thụ hết 3 Message đang chờ (`Ready` giảm về `0`) và lưu đủ 3 phân công vào `assignment_db` |
| 4 | Gửi nhiều Request đồng thời | Dùng Postman chạy script gửi 20 Request `POST /api/demo/order` (hoặc `POST /api/deliveries`) | Request phản hồi nhanh (~1s); RabbitMQ giữ Message trong Queue để Consumer xử lý tuần tự (`prefetch=1`, `concurrency=1`) không gây quá tải |
| 5 | Message chứa dữ liệu không hợp lệ | Publish 1 JSON thiếu `deliveryId` hoặc `trackingCode` rỗng trực tiếp từ RabbitMQ UI vào `delivery.exchange` với Routing Key `delivery.created` | `DeliveryAssignmentConsumer` phát hiện lỗi, in log `LỖI DỮ LIỆU KHÔNG HỢP LỆ` và bỏ qua an toàn, không crash Consumer |
