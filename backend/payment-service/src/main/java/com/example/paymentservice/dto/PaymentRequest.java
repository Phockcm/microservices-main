package com.example.paymentservice.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record PaymentRequest(
        @NotNull(message = "deliveryId không được để trống")
        @Positive(message = "deliveryId phải lớn hơn 0")
        Long deliveryId,

        String trackingCode,

        @PositiveOrZero(message = "Cước phí không được âm")
        BigDecimal shippingFee,

        @PositiveOrZero(message = "Tiền COD không được âm")
        BigDecimal codAmount,

        String method,
        String status
) {}
