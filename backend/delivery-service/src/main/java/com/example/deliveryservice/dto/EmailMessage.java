package com.example.deliveryservice.dto;

public record EmailMessage(
        String to,
        String subject,
        String content
) {}
