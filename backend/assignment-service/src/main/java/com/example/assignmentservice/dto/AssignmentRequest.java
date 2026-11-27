package com.example.assignmentservice.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AssignmentRequest(
        @NotNull(message = "deliveryId không được để trống")
        @Positive(message = "deliveryId phải lớn hơn 0")
        Long deliveryId,

        String trackingCode,

        @NotNull(message = "driverId không được để trống")
        @Positive(message = "driverId phải lớn hơn 0")
        Long driverId,

        String driverName,
        String status,
        String note
) {}
