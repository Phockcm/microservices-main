package com.example.assignmentservice.controller;

import com.example.assignmentservice.dto.AssignmentRequest;
import com.example.assignmentservice.dto.AssignmentResponse;
import com.example.assignmentservice.dto.DeliverySummaryResponse;
import com.example.assignmentservice.dto.DriverSummaryResponse;
import com.example.assignmentservice.service.AssignmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService service;

    public AssignmentController(AssignmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<AssignmentResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public AssignmentResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @GetMapping("/driver/{driverId}")
    public DriverSummaryResponse getDriverFromDriverService(@PathVariable Long driverId) {
        return service.fetchDriverInfo(driverId);
    }

    @GetMapping("/delivery/{deliveryId}")
    public DeliverySummaryResponse getDeliveryFromDeliveryService(@PathVariable Long deliveryId) {
        return service.fetchDeliveryInfo(deliveryId);
    }

    @PostMapping
    public ResponseEntity<AssignmentResponse> create(@Valid @RequestBody AssignmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    @PatchMapping("/{id}/complete")
    public AssignmentResponse complete(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> payload
    ) {
        String note = payload != null ? payload.get("note") : null;
        return service.complete(id, note);
    }

    @PutMapping("/{id}")
    public AssignmentResponse update(@PathVariable Long id, @Valid @RequestBody AssignmentRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
