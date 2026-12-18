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
    public List<DeliveryResponse> getAll(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestHeader(value = "X-Account-Id", required = false) Long accountId
    ) {
        return deliveryService.getAll(status, keyword, accountId);
    }

    @GetMapping("/{id}")
    public DeliveryResponse getById(@PathVariable Long id) {
        return deliveryService.getById(id);
    }

    @GetMapping("/track/{trackingCode}")
    public java.util.Map<String, String> trackByCode(@PathVariable String trackingCode) {
        var order = deliveryService.getByTrackingCode(trackingCode);
        return java.util.Map.of("trackingCode", order.trackingCode(), "status", order.status(),
                "serviceType", order.serviceType(), "createdAt", order.createdAt());
    }

    @GetMapping("/{id}/tracking")
    public List<TrackingHistory> getTrackingHistory(@PathVariable Long id) {
        deliveryService.getById(id);
        return trackingHistoryRepository.findByDeliveryIdOrderByUpdatedAtDesc(id);
    }

    @GetMapping("/customer/{customerId}")
    public CustomerResponse getCustomerFromCustomerService(@PathVariable Long customerId) {
        return deliveryService.getCustomer(customerId);
    }

    @PostMapping
    public ResponseEntity<DeliveryResponse> create(@Valid @RequestBody DeliveryRequest request,
            @RequestHeader(value = "X-Account-Id", required = false) Long accountId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(deliveryService.create(request, accountId));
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
