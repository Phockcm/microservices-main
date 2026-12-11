package com.example.deliveryservice.dto;

public record AssignmentCompletedEvent(
        Long assignmentId,
        Long deliveryId,
        String trackingCode,
        Long driverId,
        String driverName,
        String note
) {}
