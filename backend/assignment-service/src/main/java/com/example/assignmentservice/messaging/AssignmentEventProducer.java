package com.example.assignmentservice.messaging;

import com.example.assignmentservice.config.RabbitMQConfig;
import com.example.assignmentservice.dto.AssignmentCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

/**
 * Producer (Lab 05 - Quy trình 2):
 * Phát sự kiện hoàn tất giao hàng qua RabbitMQ (assignment.exchange -> delivery.completed)
 * để Delivery Service cập nhật đơn sang DELIVERED và Driver Service giải phóng tài xế về AVAILABLE.
 */
@Component
public class AssignmentEventProducer {

    private static final Logger log = LoggerFactory.getLogger(AssignmentEventProducer.class);
    private final RabbitTemplate rabbitTemplate;

    public AssignmentEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishDeliveryCompleted(AssignmentCompletedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.ASSIGNMENT_EXCHANGE,
                RabbitMQConfig.DELIVERY_COMPLETED_ROUTING_KEY,
                event
        );
        log.info("[AssignmentEventProducer] Đã phát sự kiện hoàn tất giao hàng cho đơn {}", event.trackingCode());
    }
}
