package com.example.assignmentservice.dto;

public record DeliverySummaryResponse(
        Long id,
        String trackingCode,
        String receiverName,
        String deliveryAddress,
        String status
) {}
