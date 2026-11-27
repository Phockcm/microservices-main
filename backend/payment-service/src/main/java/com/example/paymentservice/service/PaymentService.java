package com.example.paymentservice.service;

import com.example.paymentservice.dto.PaymentRequest;
import com.example.paymentservice.dto.PaymentResponse;
import com.example.paymentservice.entity.Payment;
import com.example.paymentservice.exception.ResourceNotFoundException;
import com.example.paymentservice.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository repository;

    public PaymentService(PaymentRepository repository) {
        this.repository = repository;
    }

    private PaymentResponse toResponse(Payment p) {
        return new PaymentResponse(
                p.getId(), p.getDeliveryId(), p.getTrackingCode(),
                p.getShippingFee(), p.getCodAmount(), p.getMethod(), p.getStatus()
        );
    }

    public List<PaymentResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public PaymentResponse getById(Long id) {
        Payment p = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        return toResponse(p);
    }

    public PaymentResponse create(PaymentRequest req) {
        Payment p = new Payment();
        p.setDeliveryId(req.deliveryId());
        p.setTrackingCode((req.trackingCode() != null && !req.trackingCode().isBlank())
                ? req.trackingCode()
                : "#" + req.deliveryId());
        p.setShippingFee(req.shippingFee() != null ? req.shippingFee() : BigDecimal.ZERO);
        p.setCodAmount(req.codAmount() != null ? req.codAmount() : BigDecimal.ZERO);
        p.setMethod((req.method() == null || req.method().isBlank()) ? "COD" : req.method());
        p.setStatus((req.status() == null || req.status().isBlank()) ? "UNPAID" : req.status());
        return toResponse(repository.save(p));
    }

    public PaymentResponse update(Long id, PaymentRequest req) {
        Payment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        if (req.shippingFee() != null) existing.setShippingFee(req.shippingFee());
        if (req.codAmount() != null) existing.setCodAmount(req.codAmount());
        if (req.method() != null && !req.method().isBlank()) existing.setMethod(req.method());
        if (req.status() != null && !req.status().isBlank()) existing.setStatus(req.status());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        Payment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        repository.delete(existing);
    }
}
