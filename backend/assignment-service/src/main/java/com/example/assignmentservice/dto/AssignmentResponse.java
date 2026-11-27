package com.example.assignmentservice.dto;

public record AssignmentResponse(
        Long id,
        Long deliveryId,
        String trackingCode,
        Long driverId,
        String driverName,
        String assignedAt,
        String status,
        String note
) {}
