package com.example.assignmentservice.controller;

import com.example.assignmentservice.client.DriverClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class InstanceTestController {
    private final DriverClient drivers;

    public InstanceTestController(DriverClient drivers) {
        this.drivers = drivers;
    }

    @GetMapping("/api/test/driver")
    public String driverInstance() {
        return drivers.getInstance();
    }
}
