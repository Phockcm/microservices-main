package com.example.driverservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DriverRequest(
        @NotBlank(message = "Họ tên tài xế không được để trống")
        @Size(max = 120, message = "Họ tên tối đa 120 ký tự")
        String fullName,

        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^0\\d{9,10}$", message = "Số điện thoại không đúng định dạng (10-11 số)")
        String phone,

        @NotBlank(message = "Biển số xe không được để trống")
        @Size(max = 30, message = "Biển số tối đa 30 ký tự")
        String licensePlate,

        String vehicleType,

        @NotBlank(message = "Khu vực hoạt động không được để trống")
        @Size(max = 150, message = "Khu vực tối đa 150 ký tự")
        String area,

        String status
) {}
