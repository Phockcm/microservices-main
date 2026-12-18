package com.example.deliveryservice.controller;

import com.example.deliveryservice.entity.TrackingHistory;
import com.example.deliveryservice.repository.DeliveryRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
public class DispatchController {
    private final DeliveryRepository deliveries;

    public DispatchController(DeliveryRepository deliveries) {
        this.deliveries = deliveries;
    }

    @Transactional
    @PostMapping("/internal/deliveries/{id}/dispatch")
    public boolean dispatch(@PathVariable Long id) {
        var order = deliveries.findLockedById(id).orElse(null);
        if (order == null || !"PENDING".equals(order.getStatus())) return false;
        order.setStatus("IN_TRANSIT");
        order.getTrackingHistories().add(new TrackingHistory(order, "ASSIGNED", order.getPickupAddress(), "Đã phân công tài xế"));
        order.getTrackingHistories().add(new TrackingHistory(order, "IN_TRANSIT", order.getPickupAddress(), "Đang giao hàng"));
        return true;
    }
}
