package com.example.deliveryservice.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record DeliveryRequest(
        Long customerId,

        @Size(max = 120, message = "Tên người gửi tối đa 120 ký tự")
        String senderName,

        @Size(max = 20, message = "SĐT người gửi tối đa 20 ký tự")
        String senderPhone,

        @Size(max = 255, message = "Địa chỉ lấy hàng tối đa 255 ký tự")
        String pickupAddress,

        @NotBlank(message = "Tên người nhận không được để trống")
        @Size(max = 120, message = "Tên người nhận tối đa 120 ký tự")
        String receiverName,

        @NotBlank(message = "SĐT người nhận không được để trống")
        @Size(max = 20, message = "SĐT người nhận tối đa 20 ký tự")
        String receiverPhone,

        @NotBlank(message = "Địa chỉ giao hàng không được để trống")
        @Size(max = 255, message = "Địa chỉ giao hàng tối đa 255 ký tự")
        String deliveryAddress,

        @NotBlank(message = "Mô tả kiện hàng không được để trống")
        @Size(max = 255, message = "Mô tả kiện hàng tối đa 255 ký tự")
        String packageDesc,

        @NotNull(message = "Khối lượng không được để trống")
        @Positive(message = "Khối lượng phải lớn hơn 0")
        BigDecimal weightKg,

        @Pattern(regexp = "STANDARD|EXPRESS") String serviceType,
        @Positive @Max(10000) BigDecimal distanceKm,

        @PositiveOrZero(message = "Cước phí không được âm")
        BigDecimal shippingFee,

        @PositiveOrZero(message = "Tiền COD không được âm")
        BigDecimal codAmount,

        String status
) {}
