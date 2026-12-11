package com.example.assignmentservice.dto;

import java.math.BigDecimal;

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
