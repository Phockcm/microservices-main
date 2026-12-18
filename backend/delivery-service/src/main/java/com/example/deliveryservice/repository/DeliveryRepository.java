package com.example.deliveryservice.repository;

import com.example.deliveryservice.entity.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<Delivery> findLockedById(Long id);

    List<Delivery> findByAccountIdOrderByIdDesc(Long accountId);
    Optional<Delivery> findByTrackingCodeIgnoreCase(String trackingCode);
    List<Delivery> findByStatus(String status);
}
