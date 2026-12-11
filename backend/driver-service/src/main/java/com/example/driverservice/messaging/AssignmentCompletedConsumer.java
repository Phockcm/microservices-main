package com.example.driverservice.messaging;

import com.example.driverservice.config.RabbitMQConfig;
import com.example.driverservice.dto.AssignmentCompletedEvent;
import com.example.driverservice.entity.Driver;
import com.example.driverservice.repository.DriverRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

/**
 * Consumer (Lab 05 - Quy trình 2):
 * Lắng nghe sự kiện hoàn tất giao hàng từ Assignment Service để giải phóng tài xế về AVAILABLE.
 */
@Component
public class AssignmentCompletedConsumer {

    private static final Logger log = LoggerFactory.getLogger(AssignmentCompletedConsumer.class);
    private final DriverRepository driverRepository;

    public AssignmentCompletedConsumer(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.DRIVER_COMPLETED_QUEUE)
    public void handleDeliveryCompleted(AssignmentCompletedEvent event) {
        if (event == null || event.driverId() == null || event.driverId() <= 0) {
            return;
        }
        Driver driver = driverRepository.findById(event.driverId()).orElse(null);
        if (driver == null) {
            log.warn("[DriverCompletedConsumer] Không tìm thấy tài xế ID {}", event.driverId());
            return;
        }
        if ("AVAILABLE".equalsIgnoreCase(driver.getStatus())) {
            log.info("[DriverCompletedConsumer] Tài xế {} đã ở trạng thái AVAILABLE, bỏ qua.", driver.getFullName());
            return;
        }
        driver.setStatus("AVAILABLE");
        driverRepository.save(driver);
        log.info("[DriverCompletedConsumer] Đã giải phóng tài xế {} -> AVAILABLE", driver.getFullName());
    }
}
