package com.example.deliveryservice.dto;

import java.math.BigDecimal;

/**
 * Message DTO dạng JSON (Record) gửi từ Delivery Service sang Assignment & Payment Service
 * qua RabbitMQ (Exchange: delivery.exchange, Routing Key: delivery.created).
 */
public record DeliveryCreatedEvent(
        Long deliveryId,
        String trackingCode,
        String senderName,
        String receiverName,
        String deliveryAddress,
        String serviceType,
        BigDecimal shippingFee,
        BigDecimal codAmount
) {}
