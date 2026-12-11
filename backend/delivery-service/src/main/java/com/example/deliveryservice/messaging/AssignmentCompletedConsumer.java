package com.example.deliveryservice.messaging;

import com.example.deliveryservice.config.RabbitMQConfig;
import com.example.deliveryservice.dto.AssignmentCompletedEvent;
import com.example.deliveryservice.entity.Delivery;
import com.example.deliveryservice.entity.TrackingHistory;
import com.example.deliveryservice.repository.DeliveryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Consumer (Lab 05 - Quy trình 2: Hoàn thành giao hàng):
 * Lắng nghe sự kiện từ Assignment Service để tự động cập nhật trạng thái đơn sang DELIVERED
 * và ghi nhận lịch sử hành trình (có kiểm tra Idempotency tránh xử lý trùng lặp).
 */
@Component
public class AssignmentCompletedConsumer {

    private static final Logger log = LoggerFactory.getLogger(AssignmentCompletedConsumer.class);
    private final DeliveryRepository deliveryRepository;

    public AssignmentCompletedConsumer(DeliveryRepository deliveryRepository) {
        this.deliveryRepository = deliveryRepository;
    }

    @Transactional
    @RabbitListener(queues = RabbitMQConfig.DELIVERY_COMPLETED_QUEUE)
    public void handleDeliveryCompleted(AssignmentCompletedEvent event) {
        if (event == null || event.deliveryId() == null || event.deliveryId() <= 0) {
            log.warn("[DeliveryCompletedConsumer] Bỏ qua message không hợp lệ: {}", event);
            return;
        }

        Delivery delivery = deliveryRepository.findById(event.deliveryId()).orElse(null);
        if (delivery == null) {
            log.warn("[DeliveryCompletedConsumer] Không tìm thấy vận đơn ID {}", event.deliveryId());
            return;
        }

        // Idempotency check (Lab 05 - C.2.f)
        if ("DELIVERED".equalsIgnoreCase(delivery.getStatus())) {
            log.info("[DeliveryCompletedConsumer] Vận đơn {} đã ở trạng thái DELIVERED, bỏ qua trùng lặp.", delivery.getTrackingCode());
            return;
        }

        delivery.setStatus("DELIVERED");
        String note = (event.note() != null && !event.note().isBlank())
                ? event.note()
                : "Tài xế " + (event.driverName() != null ? event.driverName() : "") + " đã hoàn tất giao hàng";
        delivery.getTrackingHistories().add(
                new TrackingHistory(delivery, "DELIVERED", delivery.getDeliveryAddress(), note)
        );
        deliveryRepository.save(delivery);
        log.info("[DeliveryCompletedConsumer] Đã cập nhật vận đơn {} -> DELIVERED", delivery.getTrackingCode());
    }
}
