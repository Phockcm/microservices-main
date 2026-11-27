package com.example.customerservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
        @NotBlank(message = "Tên khách hàng không được để trống")
        @Size(max = 120, message = "Tên khách hàng tối đa 120 ký tự")
        String name,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự")
        String phone,

        @Email(message = "Email không đúng định dạng")
        String email,

        @NotBlank(message = "Địa chỉ mặc định không được để trống")
        String defaultAddress,

        String type
) {}
