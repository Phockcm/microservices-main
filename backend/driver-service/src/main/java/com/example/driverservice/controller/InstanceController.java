package com.example.driverservice.controller;

import org.springframework.boot.web.servlet.context.ServletWebServerApplicationContext;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/drivers")
public class InstanceController {
    private final ServletWebServerApplicationContext context;

    public InstanceController(ServletWebServerApplicationContext context) {
        this.context = context;
    }

    @GetMapping("/instance")
    public String instance() {
        return "Driver Service - Port " + context.getWebServer().getPort();
    }
}
