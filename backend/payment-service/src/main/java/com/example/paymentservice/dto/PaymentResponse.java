package com.example.paymentservice.dto;

import java.math.BigDecimal;

public record PaymentResponse(
        Long id,
        Long deliveryId,
        String trackingCode,
        BigDecimal shippingFee,
        BigDecimal codAmount,
        String method,
        String status
) {}
