package com.example.driverservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record VehicleRequest(
        @NotBlank(message = "Biển số xe không được để trống")
        String licensePlate,
        @NotBlank(message = "Loại xe không được để trống")
        String vehicleType,
        String brand,
        @Positive(message = "Tải trọng phải lớn hơn 0")
        BigDecimal capacityKg
) {}
