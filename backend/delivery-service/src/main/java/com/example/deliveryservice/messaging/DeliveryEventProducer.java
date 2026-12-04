package com.example.deliveryservice.messaging;

import com.example.deliveryservice.config.RabbitMQConfig;
import com.example.deliveryservice.dto.DeliveryCreatedEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

/**
 * Producer (Lab 04 - Câu D):
 * Gửi sự kiện tạo đơn vận chuyển (DeliveryCreatedEvent dạng JSON) đến Exchange
 * delivery.exchange với Routing Key delivery.created để Assignment Service tiêu thụ.
 */
@Component
public class DeliveryEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public DeliveryEventProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishDeliveryCreated(DeliveryCreatedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfig.DELIVERY_EXCHANGE,
                RabbitMQConfig.DELIVERY_CREATED_ROUTING_KEY,
                event
        );
        System.out.println("[DeliveryEventProducer] Đã gửi yêu cầu phân công giao hàng: " + event.trackingCode());
    }
}
