package com.example.deliveryservice.service;

import com.example.deliveryservice.client.CustomerClient;
import com.example.deliveryservice.dto.CustomerResponse;
import com.example.deliveryservice.dto.DeliveryCreatedEvent;
import com.example.deliveryservice.dto.DeliveryRequest;
import com.example.deliveryservice.dto.DeliveryResponse;
import com.example.deliveryservice.entity.Delivery;
import com.example.deliveryservice.entity.TrackingHistory;
import com.example.deliveryservice.exception.ResourceNotFoundException;
import com.example.deliveryservice.messaging.DeliveryEventProducer;
import com.example.deliveryservice.repository.DeliveryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class DeliveryService {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private final DeliveryRepository deliveryRepository;
    private final CustomerClient customerClient;
    private final DeliveryEventProducer deliveryEventProducer;

    public DeliveryService(
            DeliveryRepository deliveryRepository,
            CustomerClient customerClient,
            DeliveryEventProducer deliveryEventProducer
    ) {
        this.deliveryRepository = deliveryRepository;
        this.customerClient = customerClient;
        this.deliveryEventProducer = deliveryEventProducer;
    }

    private DeliveryResponse toResponse(Delivery d) {
        return new DeliveryResponse(
                d.getId(),
                d.getCustomerId(),
                d.getTrackingCode(),
                d.getSenderName(),
                d.getSenderPhone(),
                d.getPickupAddress(),
                d.getReceiverName(),
                d.getReceiverPhone(),
                d.getDeliveryAddress(),
                d.getPackageDesc(),
                d.getWeightKg(),
                d.getServiceType(),
                d.getShippingFee(),
                d.getCodAmount(),
                d.getStatus(),
                d.getCreatedAt()
        );
    }

    private BigDecimal calculateFee(BigDecimal weightKg, String serviceType) {
        BigDecimal base = "EXPRESS".equalsIgnoreCase(serviceType)
                ? new BigDecimal("30000")
                : new BigDecimal("18000");
        BigDecimal w = weightKg != null ? weightKg : BigDecimal.ONE;
        if (w.compareTo(BigDecimal.ONE) > 0) {
            BigDecimal extraKg = w.subtract(BigDecimal.ONE).setScale(0, RoundingMode.CEILING);
            return base.add(extraKg.multiply(new BigDecimal("5000")));
        }
        return base;
    }

    public CustomerResponse getCustomer(Long customerId) {
        return customerClient.getById(customerId);
    }

    public List<DeliveryResponse> getAll(String status) {
        List<Delivery> list = (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL"))
                ? deliveryRepository.findByStatus(status.toUpperCase())
                : deliveryRepository.findAll();
        return list.stream().map(this::toResponse).toList();
    }

    public DeliveryResponse getById(Long id) {
        Delivery delivery = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vận đơn: " + id));
        return toResponse(delivery);
    }

    public DeliveryResponse getByTrackingCode(String code) {
        Delivery delivery = deliveryRepository.findByTrackingCodeIgnoreCase(code)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy mã vận đơn: " + code));
        return toResponse(delivery);
    }

    /**
     * Quy trình nghiệp vụ liên Microservices (Lab 03 - Câu C):
     * Nếu có customerId, gọi Customer Service qua RestClient để kiểm tra thông tin khách hàng,
     * tính cước phí vận chuyển, lưu Delivery + TrackingHistory trong 1 Transaction.
     */
    @Transactional
    public DeliveryResponse create(DeliveryRequest request) {
        String senderName = request.senderName();
        String senderPhone = request.senderPhone();
        String pickupAddress = request.pickupAddress();

        if (request.customerId() != null) {
            CustomerResponse customer = customerClient.getById(request.customerId());
            if (senderName == null || senderName.isBlank()) senderName = customer.name();
            if (senderPhone == null || senderPhone.isBlank()) senderPhone = customer.phone();
            if (pickupAddress == null || pickupAddress.isBlank()) pickupAddress = customer.defaultAddress();
        }

        if (senderName == null || senderName.isBlank()) senderName = "Khách vãng lai";
        if (senderPhone == null || senderPhone.isBlank()) senderPhone = "0000000000";
        if (pickupAddress == null || pickupAddress.isBlank()) pickupAddress = "Bưu cục A1 Express";

        String serviceType = (request.serviceType() == null || request.serviceType().isBlank())
                ? "STANDARD"
                : request.serviceType().toUpperCase();

        Delivery delivery = new Delivery();
        delivery.setCustomerId(request.customerId());
        delivery.setTrackingCode("A1-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        delivery.setSenderName(senderName);
        delivery.setSenderPhone(senderPhone);
        delivery.setPickupAddress(pickupAddress);
        delivery.setReceiverName(request.receiverName());
        delivery.setReceiverPhone(request.receiverPhone());
        delivery.setDeliveryAddress(request.deliveryAddress());
        delivery.setPackageDesc(request.packageDesc());
        delivery.setWeightKg(request.weightKg());
        delivery.setServiceType(serviceType);
        delivery.setShippingFee(request.shippingFee() != null ? request.shippingFee() : calculateFee(request.weightKg(), serviceType));
        delivery.setCodAmount(request.codAmount() != null ? request.codAmount() : BigDecimal.ZERO);
        delivery.setStatus((request.status() == null || request.status().isBlank()) ? "PENDING" : request.status().toUpperCase());
        delivery.setCreatedAt(LocalDateTime.now().format(FORMATTER));

        delivery.getTrackingHistories().add(
                new TrackingHistory(delivery, delivery.getStatus(), delivery.getPickupAddress(), "Đơn vận chuyển đã được khởi tạo")
        );

        Delivery saved = deliveryRepository.save(delivery);

        // Lab 04 - Câu D: Gửi sự kiện bất đồng bộ sang Assignment Service qua RabbitMQ
        try {
            deliveryEventProducer.publishDeliveryCreated(new DeliveryCreatedEvent(
                    saved.getId(),
                    saved.getTrackingCode(),
                    saved.getSenderName(),
                    saved.getReceiverName(),
                    saved.getDeliveryAddress(),
                    saved.getServiceType(),
                    saved.getCodAmount()
            ));
        } catch (Exception ex) {
            System.err.println("[DeliveryService] Không thể gửi Message sang RabbitMQ (có thể RabbitMQ chưa chạy): " + ex.getMessage());
        }

        return toResponse(saved);
    }

    @Transactional
    public DeliveryResponse update(Long id, DeliveryRequest request) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vận đơn: " + id));
        String oldStatus = existing.getStatus();

        if (request.customerId() != null) existing.setCustomerId(request.customerId());
        if (request.senderName() != null && !request.senderName().isBlank()) existing.setSenderName(request.senderName());
        if (request.senderPhone() != null && !request.senderPhone().isBlank()) existing.setSenderPhone(request.senderPhone());
        if (request.pickupAddress() != null && !request.pickupAddress().isBlank()) existing.setPickupAddress(request.pickupAddress());
        existing.setReceiverName(request.receiverName());
        existing.setReceiverPhone(request.receiverPhone());
        existing.setDeliveryAddress(request.deliveryAddress());
        existing.setPackageDesc(request.packageDesc());
        existing.setWeightKg(request.weightKg());
        String svc = (request.serviceType() == null || request.serviceType().isBlank()) ? existing.getServiceType() : request.serviceType();
        existing.setServiceType(svc);
        existing.setShippingFee(request.shippingFee() != null ? request.shippingFee() : calculateFee(request.weightKg(), svc));
        if (request.codAmount() != null) existing.setCodAmount(request.codAmount());
        if (request.status() != null && !request.status().isBlank()) {
            existing.setStatus(request.status().toUpperCase());
            if (!existing.getStatus().equals(oldStatus)) {
                existing.getTrackingHistories().add(
                        new TrackingHistory(existing, existing.getStatus(), existing.getDeliveryAddress(), "Cập nhật trạng thái -> " + existing.getStatus())
                );
            }
        }
        return toResponse(deliveryRepository.save(existing));
    }

    public void delete(Long id) {
        Delivery existing = deliveryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vận đơn: " + id));
        deliveryRepository.delete(existing);
    }
}
