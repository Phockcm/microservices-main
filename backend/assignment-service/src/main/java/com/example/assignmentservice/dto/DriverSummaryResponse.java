package com.example.assignmentservice.dto;

public record DriverSummaryResponse(
        Long id,
        String fullName,
        String phone,
        String licensePlate,
        String area,
        String status
) {}
