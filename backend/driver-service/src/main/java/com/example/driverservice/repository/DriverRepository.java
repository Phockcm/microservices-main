package com.example.driverservice.repository;

import com.example.driverservice.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    @Transactional
    @Modifying
    @Query("update Driver d set d.status='BUSY', d.activeDeliveryId=?2 where d.id=?1 and d.status='AVAILABLE' and d.activeDeliveryId is null")
    int claim(Long id, Long deliveryId);

    @Transactional
    @Modifying
    @Query("update Driver d set d.status='AVAILABLE', d.activeDeliveryId=null where d.id=?1 and d.activeDeliveryId=?2")
    int release(Long id, Long deliveryId);

    List<Driver> findByStatus(String status);
    List<Driver> findByAreaContainingIgnoreCase(String area);
}
