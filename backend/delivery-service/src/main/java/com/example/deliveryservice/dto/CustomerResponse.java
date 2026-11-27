package com.example.deliveryservice.dto;

public record CustomerResponse(
        Long id,
        String name,
        String phone,
        String email,
        String defaultAddress,
        String type
) {}
