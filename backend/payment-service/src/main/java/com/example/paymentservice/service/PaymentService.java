package com.example.paymentservice.service;

import com.example.paymentservice.dto.PaymentRequest;
import com.example.paymentservice.dto.PaymentResponse;
import com.example.paymentservice.entity.Payment;
import com.example.paymentservice.exception.ResourceNotFoundException;
import com.example.paymentservice.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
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

    public List<PaymentResponse> getAll(String status) {
        List<Payment> list = (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL"))
                ? repository.findByStatus(status.toUpperCase())
                : repository.findAll();
        return list.stream().map(this::toResponse).toList();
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
        p.setMethod((req.method() == null || req.method().isBlank()) ? "COD" : req.method().toUpperCase());
        p.setStatus((req.status() == null || req.status().isBlank()) ? "UNPAID" : req.status().toUpperCase());
        Payment saved = repository.save(p);
        log.info("Tạo giao dịch thanh toán {} cho đơn {}", saved.getId(), saved.getTrackingCode());
        return toResponse(saved);
    }

    public PaymentResponse update(Long id, PaymentRequest req) {
        Payment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        if (req.shippingFee() != null) existing.setShippingFee(req.shippingFee());
        if (req.codAmount() != null) existing.setCodAmount(req.codAmount());
        if (req.method() != null && !req.method().isBlank()) existing.setMethod(req.method().toUpperCase());
        if (req.status() != null && !req.status().isBlank()) existing.setStatus(req.status().toUpperCase());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        Payment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        if ("SETTLED".equalsIgnoreCase(existing.getStatus())) {
            throw new IllegalStateException("Không được phép xóa giao dịch đã đối soát (SETTLED)");
        }
        repository.delete(existing);
    }
}
