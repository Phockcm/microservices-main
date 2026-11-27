package com.example.deliveryservice.controller;

import com.example.deliveryservice.dto.CustomerResponse;
import com.example.deliveryservice.dto.DeliveryRequest;
import com.example.deliveryservice.dto.DeliveryResponse;
import com.example.deliveryservice.entity.TrackingHistory;
import com.example.deliveryservice.repository.TrackingHistoryRepository;
import com.example.deliveryservice.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;
    private final TrackingHistoryRepository trackingHistoryRepository;

    public DeliveryController(DeliveryService deliveryService, TrackingHistoryRepository trackingHistoryRepository) {
        this.deliveryService = deliveryService;
        this.trackingHistoryRepository = trackingHistoryRepository;
    }

    @GetMapping
    public List<DeliveryResponse> getAll(@RequestParam(required = false) String status) {
        return deliveryService.getAll(status);
    }

    @GetMapping("/{id}")
    public DeliveryResponse getById(@PathVariable Long id) {
        return deliveryService.getById(id);
    }

    @GetMapping("/track/{trackingCode}")
    public DeliveryResponse trackByCode(@PathVariable String trackingCode) {
        return deliveryService.getByTrackingCode(trackingCode);
    }

    @GetMapping("/{id}/tracking")
    public List<TrackingHistory> getTrackingHistory(@PathVariable Long id) {
        deliveryService.getById(id);
        return trackingHistoryRepository.findByDeliveryIdOrderByUpdatedAtDesc(id);
    }

    /**
     * API kiểm tra giao tiếp đồng bộ RestClient sang Customer Service (:8084) — Lab 03 Câu B
     */
    @GetMapping("/customer/{customerId}")
    public CustomerResponse getCustomerFromCustomerService(@PathVariable Long customerId) {
        return deliveryService.getCustomer(customerId);
    }

    @PostMapping
    public ResponseEntity<DeliveryResponse> create(@Valid @RequestBody DeliveryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(deliveryService.create(request));
    }

    @PutMapping("/{id}")
    public DeliveryResponse update(@PathVariable Long id, @Valid @RequestBody DeliveryRequest request) {
        return deliveryService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        deliveryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
