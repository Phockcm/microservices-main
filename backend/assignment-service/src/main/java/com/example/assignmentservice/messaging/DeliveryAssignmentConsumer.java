package com.example.assignmentservice.messaging;

import com.example.assignmentservice.client.DriverClient;
import com.example.assignmentservice.config.RabbitMQConfig;
import com.example.assignmentservice.dto.DeliveryCreatedEvent;
import com.example.assignmentservice.dto.DriverSummaryResponse;
import com.example.assignmentservice.entity.Assignment;
import com.example.assignmentservice.repository.AssignmentRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Consumer (Lab 04 - Câu D):
 * Lắng nghe Queue assignment.delivery.queue để tiếp nhận yêu cầu phân công giao hàng
 * bất đồng bộ từ Delivery Service, kiểm tra tính hợp lệ dữ liệu, kết hợp RestClient
 * gọi Driver Service tìm tài xế rảnh và lưu bản ghi phân công vào assignment_db.
 */
@Component
public class DeliveryAssignmentConsumer {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private final AssignmentRepository assignmentRepository;
    private final DriverClient driverClient;

    public DeliveryAssignmentConsumer(AssignmentRepository assignmentRepository, DriverClient driverClient) {
        this.assignmentRepository = assignmentRepository;
        this.driverClient = driverClient;
    }

    @RabbitListener(queues = RabbitMQConfig.ASSIGNMENT_QUEUE)
    public void handleDeliveryCreated(DeliveryCreatedEvent event) {
        System.out.println("====================================================");
        System.out.println("[AssignmentConsumer] Nhận sự kiện từ RabbitMQ trên Thread: " + Thread.currentThread().getName());
        System.out.println("[AssignmentConsumer] Payload: " + event);

        // 1. Kiểm tra tính hợp lệ của Message (Lab 04 - Test Case 5)
        if (event == null || event.deliveryId() == null || event.deliveryId() <= 0
                || event.trackingCode() == null || event.trackingCode().isBlank()
                || event.deliveryAddress() == null || event.deliveryAddress().isBlank()) {
            System.err.println("[AssignmentConsumer] LỖI DỮ LIỆU KHÔNG HỢP LỆ — Bỏ qua Message: " + event);
            return;
        }

        // 2. Tránh tạo trùng nếu đơn đã được phân công trước đó
        if (!assignmentRepository.findByDeliveryId(event.deliveryId()).isEmpty()) {
            System.out.println("[AssignmentConsumer] Đơn " + event.trackingCode() + " đã có phân công, bỏ qua.");
            return;
        }

        // 3. Kết hợp RestClient (Lab 03) gọi Driver Service tìm tài xế đang AVAILABLE
        List<DriverSummaryResponse> availableDrivers = driverClient.getAvailableDrivers();

        Assignment assignment = new Assignment();
        assignment.setDeliveryId(event.deliveryId());
        assignment.setTrackingCode(event.trackingCode());
        assignment.setAssignedAt(LocalDateTime.now().format(FORMATTER));

        if (!availableDrivers.isEmpty()) {
            DriverSummaryResponse selected = availableDrivers.get(0);
            assignment.setDriverId(selected.id());
            assignment.setDriverName(selected.fullName());
            assignment.setStatus("ASSIGNED");
            assignment.setNote("Tự động phân công qua RabbitMQ — Giao đến: " + event.deliveryAddress());
            System.out.println("[AssignmentConsumer] Đã tự động ghép tài xế: " + selected.fullName()
                    + " cho đơn " + event.trackingCode());
        } else {
            assignment.setDriverId(0L);
            assignment.setDriverName("Chờ điều phối");
            assignment.setStatus("WAITING_DRIVER");
            assignment.setNote("Tiếp nhận qua RabbitMQ — Hiện chưa có tài xế AVAILABLE");
            System.out.println("[AssignmentConsumer] Tạo phiếu chờ điều phối cho đơn " + event.trackingCode());
        }

        assignmentRepository.save(assignment);
        System.out.println("[AssignmentConsumer] Đã lưu phân công vào assignment_db thành công!");
        System.out.println("====================================================");
    }
}
