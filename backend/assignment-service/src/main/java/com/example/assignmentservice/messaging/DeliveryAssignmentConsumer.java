package com.example.assignmentservice.messaging;

import com.example.assignmentservice.client.DriverClient;
import com.example.assignmentservice.config.RabbitMQConfig;
import com.example.assignmentservice.dto.DeliveryCreatedEvent;
import com.example.assignmentservice.dto.DriverSummaryResponse;
import com.example.assignmentservice.dto.AssignmentRequest;
import com.example.assignmentservice.service.AssignmentService;
import com.example.assignmentservice.repository.AssignmentRepository;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Consumer (Lab 04 - Câu D):
 * Lắng nghe Queue assignment.delivery.queue để tiếp nhận yêu cầu phân công giao hàng
 * bất đồng bộ từ Delivery Service, kiểm tra tính hợp lệ dữ liệu, kết hợp RestClient
 * gọi Driver Service tìm tài xế rảnh và lưu bản ghi phân công vào assignment_db.
 */
@Component
public class DeliveryAssignmentConsumer {

    private final AssignmentService service;
    private final AssignmentRepository assignmentRepository;
    private final DriverClient driverClient;

    public DeliveryAssignmentConsumer(AssignmentRepository assignmentRepository, DriverClient driverClient, AssignmentService service) {
        this.service = service;
        this.assignmentRepository = assignmentRepository;
        this.driverClient = driverClient;
    }

    @RabbitListener(queues = RabbitMQConfig.ASSIGNMENT_QUEUE)
    public void handleDeliveryCreated(DeliveryCreatedEvent event) {
        System.out.println("====================================================");
        System.out.println("[AssignmentConsumer] Nhận sự kiện từ RabbitMQ trên Thread: " + Thread.currentThread().getName());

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

        for (DriverSummaryResponse driver : availableDrivers) {
            try {
                service.create(new AssignmentRequest(event.deliveryId(), event.trackingCode(), driver.id(),
                        driver.fullName(), "PICKED_UP", "Điều phối tự động"));
                return;
            } catch (IllegalStateException ex) {
                if (!assignmentRepository.findByDeliveryId(event.deliveryId()).isEmpty()) return;
            }
        }
        // Without a free driver, keep the order PENDING for manual dispatch.

    }
}
