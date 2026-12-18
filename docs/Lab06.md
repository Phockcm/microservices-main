# Lab 06 – A1 Express Logistics

Dự án giữ Spring Boot 3.4.3 và Java 17 của Lab 05, dùng Spring Cloud 2024.0.1. Maven có thể chạy bằng JDK 21. Lệnh `mvn -f backend/pom.xml clean package` đóng gói toàn bộ 8 ứng dụng.

## Kiểm tra hệ thống

1. [Khởi động dự án](../README.md#5-hướng-dẫn-chạy-dự-án). Kiểm tra [Eureka](http://localhost:8761) có 5 dịch vụ nghiệp vụ cùng Gateway ở trạng thái UP. Đợi vài giây để Gateway cập nhật danh sách.
2. Mở [cấu hình tài xế](http://localhost:8888/driver-service/default). Config Server đọc các tệp trong [config-repo](../backend/config-server/config-repo) từ thư mục làm việc `backend/config-server`. Tệp chung đặt địa chỉ Eureka. Tệp riêng đặt cổng, thông báo, địa chỉ dịch vụ hoặc các tuyến Gateway. Thông tin đăng nhập cơ sở dữ liệu vẫn nằm phía ứng dụng.
3. Mở terminal mới trong `backend/driver-service`, chạy `mvn spring-boot:run "-Dspring-boot.run.arguments=--server.port=8086"`. Hai instance dùng chung driver_db. Cổng 8083 đã dành cho assignment-service.
4. Chạy đoạn PowerShell dưới đây. Đường dẫn đầu kiểm tra Gateway gọi trực tiếp dịch vụ tài xế. Đường dẫn sau đi qua assignment-service rồi dùng RestClient gọi `http://driver-service/api/drivers/instance`.

```powershell
foreach ($path in 'drivers/instance', 'test/driver') {
    1..6 | ForEach-Object { Invoke-RestMethod "http://localhost:8080/api/$path" }
}
```

5. Dừng một instance bằng Ctrl+C, chờ Eureka và các client cập nhật rồi chạy lại. Thêm instance bằng lệnh ở bước 3 với cổng 8087. Danh sách sẽ tự mở rộng.
6. Sửa `app.message` trong [driver-service.properties](../backend/config-server/config-repo/driver-service.properties). Khởi động lại các instance tài xế rồi mở [thông báo qua Gateway](http://localhost:8080/api/drivers/message). Nếu chỉ khởi động lại một instance, hai phiên bản thông báo có thể xuất hiện xen kẽ.

## Kết quả chạy thử

| Phép thử | Kết quả quan sát |
| --- | --- |
| GET qua Gateway với drivers, vehicles, deliveries, assignments, customers và payments | Cả 6 trả về HTTP 200 |
| CORS preflight PATCH từ localhost:5173 và GET từ https://invalid.example | HTTP 200 và 403 tương ứng |
| Gateway và RestClient khi có 2 instance | Mỗi đường gọi lần lượt trả về 8086, 8081, 8086, 8081 |
| Dừng tiến trình và gỡ đăng ký 8081 khỏi Eureka | Cả 8 lần gọi đều đến 8086 |
| Thêm 8087 sau khi đổi cấu hình | Hai đường gọi luân phiên 8087 và 8086. Instance mới trả về “Welcome to A1 Express Driver Service” |

Lần kiểm tra này dùng MySQL hiện có, tắt cập nhật schema và các listener RabbitMQ. Các phép thử chỉ đọc dữ liệu nghiệp vụ.

## Trả lời câu hỏi

1. **Service Discovery là gì?** Đây là cơ chế tìm địa chỉ dịch vụ theo tên. Các instance đăng ký và gửi heartbeat cho Eureka. Client tra danh sách này nên không phải sửa IP và cổng trong mã khi triển khai lại.
2. **Service khác instance thế nào?** Service là một chức năng có tên chung. Instance là một tiến trình cụ thể đang chạy chức năng đó.
3. **Có thể chạy nhiều instance trên một máy không?** Có, dùng các cổng khác nhau như bước 3. Có thể triển khai trên nhiều máy chủ, máy ảo hoặc container với địa chỉ riêng.
4. **Load Balancing có ích gì?** Spring Cloud LoadBalancer chọn một instance từ danh sách Eureka cung cấp cho mỗi yêu cầu. Việc phân phối tải giúp giảm áp lực lên từng tiến trình. Thêm instance cùng tên không cần đổi mã.
5. **Khi instance dừng thì sao?** Trong lúc danh sách chưa cập nhật, một số yêu cầu có thể lỗi. Sau khi loại instance đã dừng, tải chuyển sang các instance còn lại. Nếu không còn instance nào, Gateway mặc định trả HTTP 503 cho tuyến đó.
6. **@LoadBalanced làm gì?** Spring thêm bộ chặn vào RestClient.Builder để phân giải tên service trong URL thành địa chỉ của instance được chọn.
7. **API Gateway làm gì?** Gateway nhận yêu cầu tại cổng 8080, đối chiếu đường dẫn, rồi chuyển đến dịch vụ tương ứng qua URI dạng `lb://driver-service`.
8. **Vì sao đặt CORS tại Gateway?** Một nơi quản lý nguồn, phương thức và header được phép giúp các tuyến nhất quán, tránh trả header CORS trùng nhau.
9. **Config Server giải quyết vấn đề gì?** Các dịch vụ lấy cấu hình chung và riêng theo tên, profile khi khởi động. Có thể đổi thông số bên ngoài mã nguồn.
10. **Cấu hình có tự cập nhật không?** Dự án này đọc cấu hình khi khởi động. Muốn cập nhật lúc đang chạy cần bổ sung cơ chế refresh cho các thành phần hỗ trợ.
11. **Ba máy chủ khác nhau thế nào?** Eureka cho biết dịch vụ đang chạy ở đâu. Gateway chuyển tiếp yêu cầu. Config Server cung cấp các giá trị cấu hình.
