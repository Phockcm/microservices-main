package com.example.paymentservice.messaging;

import com.example.paymentservice.config.RabbitMQConfig;
import com.example.paymentservice.dto.DeliveryCreatedEvent;
import com.example.paymentservice.entity.Payment;
import com.example.paymentservice.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Consumer (Lab 05): Lắng nghe sự kiện tạo vận đơn từ Delivery Service qua RabbitMQ
 * để tự động khởi tạo giao dịch cước phí / thu hộ COD trong payment_db (có kiểm tra trùng lặp).
 */
@Component
public class PaymentDeliveryConsumer {

    private static final Logger log = LoggerFactory.getLogger(PaymentDeliveryConsumer.class);
    private final PaymentRepository paymentRepository;

    public PaymentDeliveryConsumer(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.PAYMENT_QUEUE)
    public void handleDeliveryCreated(DeliveryCreatedEvent event) {
        if (event == null || event.deliveryId() == null || event.deliveryId() <= 0
                || event.trackingCode() == null || event.trackingCode().isBlank()) {
            log.warn("[PaymentConsumer] Bỏ qua message không hợp lệ: {}", event);
            return;
        }

        // Cơ chế Idempotency tránh tạo trùng giao dịch khi nhận lại Message
        if (paymentRepository.findByDeliveryId(event.deliveryId()).isPresent()) {
            log.info("[PaymentConsumer] Giao dịch cho vận đơn {} đã tồn tại, bỏ qua.", event.trackingCode());
            return;
        }

        BigDecimal cod = event.codAmount() != null ? event.codAmount() : BigDecimal.ZERO;
        BigDecimal fee = event.shippingFee() != null ? event.shippingFee() : BigDecimal.ZERO;

        Payment payment = new Payment();
        payment.setDeliveryId(event.deliveryId());
        payment.setTrackingCode(event.trackingCode());
        payment.setShippingFee(fee);
        payment.setCodAmount(cod);
        payment.setMethod(cod.compareTo(BigDecimal.ZERO) > 0 ? "COD" : "BANK_TRANSFER");
        payment.setStatus(cod.compareTo(BigDecimal.ZERO) > 0 ? "PENDING_COLLECT" : "UNPAID");

        paymentRepository.save(payment);
        log.info("[PaymentConsumer] Đã khởi tạo giao dịch COD/Cước phí cho đơn {}", event.trackingCode());
    }
}
