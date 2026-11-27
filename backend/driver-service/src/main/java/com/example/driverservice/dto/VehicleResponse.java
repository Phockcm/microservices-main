package com.example.driverservice.dto;

import java.math.BigDecimal;

public record VehicleResponse(
        Long id,
        String licensePlate,
        String vehicleType,
        String brand,
        BigDecimal capacityKg
) {}
