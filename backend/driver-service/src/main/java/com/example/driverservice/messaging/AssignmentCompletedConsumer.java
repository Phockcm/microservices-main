package com.example.driverservice.messaging;

import com.example.driverservice.config.RabbitMQConfig;
import com.example.driverservice.dto.AssignmentCompletedEvent;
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
        if (driverRepository.release(event.driverId(), event.deliveryId()) == 1) {
            log.info("Đã giải phóng tài xế {}", event.driverId());
        }
    }
}
