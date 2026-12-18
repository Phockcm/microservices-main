package com.example.assignmentservice.service;

import com.example.assignmentservice.client.DeliveryClient;
import com.example.assignmentservice.client.DriverClient;
import com.example.assignmentservice.dto.AssignmentCompletedEvent;
import com.example.assignmentservice.dto.AssignmentRequest;
import com.example.assignmentservice.dto.AssignmentResponse;
import com.example.assignmentservice.dto.DeliverySummaryResponse;
import com.example.assignmentservice.dto.DriverSummaryResponse;
import com.example.assignmentservice.entity.Assignment;
import com.example.assignmentservice.exception.ResourceNotFoundException;
import com.example.assignmentservice.messaging.AssignmentEventProducer;
import com.example.assignmentservice.repository.AssignmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class AssignmentService {

    private static final Logger log = LoggerFactory.getLogger(AssignmentService.class);
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    private final AssignmentRepository repository;
    private final DriverClient driverClient;
    private final DeliveryClient deliveryClient;
    private final AssignmentEventProducer eventProducer;

    public AssignmentService(
            AssignmentRepository repository,
            DriverClient driverClient,
            DeliveryClient deliveryClient,
            AssignmentEventProducer eventProducer
    ) {
        this.repository = repository;
        this.driverClient = driverClient;
        this.deliveryClient = deliveryClient;
        this.eventProducer = eventProducer;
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

        if (!"AVAILABLE".equalsIgnoreCase(driver.status())) {
            throw new IllegalStateException("Tài xế " + driver.fullName() + " hiện không ở trạng thái AVAILABLE");
        }
        if (!"PENDING".equals(delivery.status())) {
            throw new IllegalStateException("Đơn không còn chờ phân công.");
        }
        Assignment a = repository.findByDeliveryId(delivery.id()).stream().findFirst().orElseGet(Assignment::new);
        if (a.getId() != null && !"WAITING_DRIVER".equals(a.getStatus())) {
            throw new IllegalStateException("Đơn đã được phân công.");
        }
        a.setDeliveryId(delivery.id());
        a.setTrackingCode(delivery.trackingCode());
        a.setDriverId(driver.id());
        a.setDriverName(driver.fullName());
        a.setAssignedAt(LocalDateTime.now().format(FORMATTER));
        a.setStatus("PICKED_UP");
        a.setNote(req.note());
        Assignment saved = repository.saveAndFlush(a);
        if (!driverClient.claim(driver.id(), delivery.id())) {
            throw new IllegalStateException("Tài xế vừa nhận đơn khác.");
        }
        try {
            if (!deliveryClient.dispatch(delivery.id())) {
                throw new IllegalStateException("Đơn không còn chờ phân công.");
            }
        } catch (RuntimeException ex) {
            driverClient.release(driver.id(), delivery.id());
            throw ex;
        }
        log.info("Đã phân công tài xế {} cho đơn {}", saved.getDriverName(), saved.getTrackingCode());
        return toResponse(saved);
    }

    /**
     * Quy trình nghiệp vụ 2 (Lab 05): Kết hợp RestClient kiểm tra đơn & RabbitMQ phát sự kiện hoàn tất giao hàng.
     */
    @Transactional
    public AssignmentResponse complete(Long id, String note) {
        Assignment existing = repository.findLockedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phân công: " + id));

        if ("COMPLETED".equalsIgnoreCase(existing.getStatus())) {
            throw new IllegalStateException("Phân công #" + id + " đã được hoàn tất trước đó");
        }

        // Kiểm tra lại thông tin đơn hàng qua RestClient trước khi xác nhận hoàn tất
        DeliverySummaryResponse delivery = deliveryClient.getById(existing.getDeliveryId());
        if (existing.getDriverId() <= 0 || !"IN_TRANSIT".equals(delivery.status())) {
            throw new IllegalStateException("Đơn chưa được giao cho tài xế.");
        }
        existing.setStatus("COMPLETED");
        if (note != null && !note.isBlank()) {
            existing.setNote(note);
        } else {
            existing.setNote("Đã giao thành công đơn " + delivery.trackingCode());
        }

        Assignment saved = repository.save(existing);

        try {
            eventProducer.publishDeliveryCompleted(new AssignmentCompletedEvent(
                    saved.getId(),
                    saved.getDeliveryId(),
                    saved.getTrackingCode(),
                    saved.getDriverId(),
                    saved.getDriverName(),
                    saved.getNote()
            ));
        } catch (Exception ex) {
            throw new IllegalStateException("Không thể xác nhận giao hàng. Vui lòng thử lại.", ex);
        }

        return toResponse(saved);
    }

    public AssignmentResponse update(Long id, AssignmentRequest req) {
        Assignment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phân công: " + id));
        if (!existing.getDriverId().equals(req.driverId()) || !existing.getDeliveryId().equals(req.deliveryId())
                || (req.status() != null && !existing.getStatus().equals(req.status()))) {
            throw new IllegalStateException("Không thể thay đổi liên kết phân công trực tiếp.");
        }
        existing.setNote(req.note());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        Assignment existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phân công: " + id));
        if (!"WAITING_DRIVER".equals(existing.getStatus())) throw new IllegalStateException("Không thể xóa phân công đã nhận.");
        repository.delete(existing);
    }
}
