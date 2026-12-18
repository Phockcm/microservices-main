package com.example.driverservice.controller;

import com.example.driverservice.service.DriverService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/internal/drivers/{id}/deliveries/{deliveryId}")
public class DispatchController {
    private final DriverService drivers;

    public DispatchController(DriverService drivers) {
        this.drivers = drivers;
    }

    @PostMapping
    public boolean claim(@PathVariable Long id, @PathVariable Long deliveryId) {
        return drivers.claim(id, deliveryId);
    }

    @DeleteMapping
    public void release(@PathVariable Long id, @PathVariable Long deliveryId) {
        drivers.release(id, deliveryId);
    }
}
