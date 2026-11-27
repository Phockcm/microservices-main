package com.example.driverservice.dto;

public record DriverResponse(
        Long id,
        String fullName,
        String phone,
        String licensePlate,
        String vehicleType,
        String area,
        String status
) {}
