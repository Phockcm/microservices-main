# BÁO CÁO HOÀN THIỆN ĐỒ ÁN GIAI ĐOẠN 1 — LAB 05

- **Sinh viên:** Châu Minh Khoa — **MSSV:** `2124110096`
- **Đề tài:** Hệ thống Quản lý Vận chuyển & Giao hàng (**A1 Express Logistics**)

---

## 1. Sơ đồ kiến trúc tổng thể hệ thống (Lab 05 – Câu A)

```mermaid
flowchart TB
    FE["Frontend ReactJS (Vite JSX - Port 5173)<br/>Client (/) · Admin (/admin) · Mock Auth (/login)"]

    FE -->|REST API / Axios| DRV["driver-service (:8081)<br/>drivers, vehicles"]
    FE -->|REST API / Axios| DEL["delivery-service (:8082)<br/>deliveries, tracking_histories, @Scheduled"]
    FE -->|REST API / Axios| ASG["assignment-service (:8083)<br/>assignments"]
    FE -->|REST API / Axios| CUS["customer-service (:8084)<br/>customers"]
    FE -->|REST API / Axios| PAY["payment-service (:8085)<br/>payments"]

    DEL -.->|RestClient| CUS
    ASG -.->|RestClient| DRV
    ASG -.->|RestClient| DEL

    DRV --> DB1[("driver_db<br/>MySQL")]
    DEL --> DB2[("delivery_db<br/>MySQL")]
    ASG --> DB3[("assignment_db<br/>MySQL")]
    CUS --> DB4[("customer_db<br/>MySQL")]
    PAY --> DB5[("payment_db<br/>MySQL")]

    DEL -->|Publish delivery.created| MQ[["RabbitMQ Message Broker<br/>delivery.exchange · assignment.exchange"]]
    MQ -->|assignment.delivery.queue| ASG
    MQ -->|payment.delivery.queue| PAY
    ASG -->|Publish delivery.completed| MQ
    MQ -->|delivery.completed.queue| DEL
    MQ -->|driver.completed.queue| DRV
```

---

## 2. Hai quy trình nghiệp vụ kết hợp `RestClient` và `RabbitMQ` (Câu C.3 & Câu E)

| Quy trình | Bước `RestClient` (Đồng bộ) | Bước `RabbitMQ` (Bất đồng bộ JSON) | Kết quả End-to-End |
| :--- | :--- | :--- | :--- |
| **1. Tạo đơn giao hàng** | `delivery-service` gọi `customer-service` lấy thông tin & địa chỉ shop (`CustomerClient`) | `delivery-service` publish `DeliveryCreatedEvent` (`delivery.exchange` → `delivery.created`) | `assignment-service` nhận từ `assignment.delivery.queue` tìm tài xế rảnh; `payment-service` nhận từ `payment.delivery.queue` khởi tạo COD |
| **2. Hoàn thành giao hàng** | `assignment-service` gọi `delivery-service` kiểm tra đơn (`DeliveryClient`) | `assignment-service` publish `AssignmentCompletedEvent` (`assignment.exchange` → `delivery.completed`) | `delivery-service` đổi trạng thái đơn sang `DELIVERED` + thêm `TrackingHistory`; `driver-service` giải phóng tài xế về `AVAILABLE` |

### Các cơ chế kỹ thuật bổ sung trong Lab 05
- **Chống xử lý trùng lặp (Idempotency):** Các Consumer (`DeliveryAssignmentConsumer`, `PaymentDeliveryConsumer`, `AssignmentCompletedConsumer`) đều kiểm tra trạng thái/bản ghi tồn tại trước khi ghi DB.
- **Tác vụ định kỳ `@Scheduled`:** `PendingDeliveryScheduler` (`delivery-service`) kiểm tra định kỳ các đơn `PENDING` chưa điều phối.
- **Logging SLF4J/Logback:** Ghi log ra `logs/<service>.log` cho toàn bộ 5 service, không ghi mật khẩu hay chuỗi kết nối nhạy cảm.
- **Ràng buộc nghiệp vụ:** Không cho phép xóa vận đơn `DELIVERED`, tài xế `BUSY`, hoặc giao dịch đã đối soát `SETTLED`.
