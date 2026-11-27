package com.example.deliveryservice.dto;

import java.math.BigDecimal;

public record DeliveryResponse(
        Long id,
        Long customerId,
        String trackingCode,
        String senderName,
        String senderPhone,
        String pickupAddress,
        String receiverName,
        String receiverPhone,
        String deliveryAddress,
        String packageDesc,
        BigDecimal weightKg,
        String serviceType,
        BigDecimal shippingFee,
        BigDecimal codAmount,
        String status,
        String createdAt
) {}
