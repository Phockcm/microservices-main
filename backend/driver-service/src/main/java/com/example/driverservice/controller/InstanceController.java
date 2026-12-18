package com.example.driverservice.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/drivers")
public class InstanceController {
    @GetMapping("/instance")
    public String instance(@Value("${local.server.port}") int port) {
        return "Driver Service - Port " + port;
    }

    @GetMapping("/message")
    public String message(@Value("${app.message}") String message) {
        return message;
    }
}
