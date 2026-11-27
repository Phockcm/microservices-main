package com.example.assignmentservice.service;

import com.example.assignmentservice.client.DeliveryClient;
import com.example.assignmentservice.client.DriverClient;
import com.example.assignmentservice.dto.AssignmentRequest;
import com.example.assignmentservice.dto.AssignmentResponse;
import com.example.assignmentservice.dto.DeliverySummaryResponse;
import com.example.assignmentservice.dto.DriverSummaryResponse;
import com.example.assignmentservice.entity.Assignment;
import com.example.assignmentservice.exception.ResourceNotFoundException;
import com.example.assignmentservice.repository.AssignmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class AssignmentService {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private final AssignmentRepository repository;
    private final DriverClient driverClient;
    private final DeliveryClient deliveryClient;

    public AssignmentService(
            AssignmentRepository repository,
            DriverClient driverClient,
            DeliveryClient deliveryClient
    ) {
        this.repository = repository;
        this.driverClient = driverClient;
        this.deliveryClient = deliveryClient;
    }

    private AssignmentResponse toResponse(Assignment a) {
        return new AssignmentResponse(
                a.getId(), a.getDeliveryId(), a.getTrackingCode(),
                a.getDriverId(), a.getDriverName(), a.getAssignedAt(),
                a.getStatus(), a.getNote()
        );
    }

    public List<AssignmentResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public AssignmentResponse getById(Long id) {
        Assignment a = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phân công: " + id));
        return toResponse(a);
    }

    public DriverSummaryResponse fetchDriverInfo(Long driverId) {
        return driverClient.getById(driverId);
    }

    public DeliverySummaryResponse fetchDeliveryInfo(Long deliveryId) {
        return deliveryClient.getById(deliveryId);
    }

    @Transactional
    public AssignmentResponse create(AssignmentRequest req) {
        DriverSummaryResponse driver = driverClient.getById(req.driverId());
        DeliverySummaryResponse delivery = deliveryClient.getById(req.deliveryId());

        Assignment a = new Assignment();
        a.setDeliveryId(delivery.id());
        a.setTrackingCode((req.trackingCode() != null && !req.trackingCode().isBlank())
                ? req.trackingCode()
                : delivery.trackingCode());
        a.setDriverId(driver.id());
        a.setDriverName((req.driverName() != null && !req.driverName().isBlank())
                ? req.driverName()
                : driver.fullName());
        a.setAssignedAt(LocalDateTime.now().format(FORMATTER));
        a.setStatus((req.status() == null || req.status().isBlank()) ? "PICKED_UP" : req.status());
        a.setNote(req.note());
        return toResponse(repository.save(a));
    }

    public AssignmentResponse update(Long id, AssignmentRequest req) {
        Assignment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phân công: " + id));
        if (req.status() != null && !req.status().isBlank()) existing.setStatus(req.status());
        if (req.note() != null) existing.setNote(req.note());
        if (req.driverId() != null) existing.setDriverId(req.driverId());
        if (req.driverName() != null) existing.setDriverName(req.driverName());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        Assignment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phân công: " + id));
        repository.delete(existing);
    }
}
