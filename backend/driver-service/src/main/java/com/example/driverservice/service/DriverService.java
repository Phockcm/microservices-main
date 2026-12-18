package com.example.driverservice.service;

import com.example.driverservice.dto.DriverRequest;
import com.example.driverservice.dto.DriverResponse;
import com.example.driverservice.entity.Driver;
import com.example.driverservice.exception.ResourceNotFoundException;
import com.example.driverservice.repository.DriverRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DriverService {

    private static final Logger log = LoggerFactory.getLogger(DriverService.class);
    private final DriverRepository driverRepository;

    public DriverService(DriverRepository driverRepository) {
        this.driverRepository = driverRepository;
    }

    private DriverResponse toResponse(Driver d) {
        return new DriverResponse(
                d.getId(),
                d.getFullName(),
                d.getPhone(),
                d.getLicensePlate(),
                d.getVehicleType(),
                d.getArea(),
                d.getStatus()
        );
    }

    public List<DriverResponse> getAll(String status, String keyword) {
        List<Driver> list = (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL"))
                ? driverRepository.findByStatus(status.toUpperCase())
                : driverRepository.findAll();
        if (keyword != null && !keyword.isBlank()) {
            String q = keyword.trim().toLowerCase();
            list = list.stream().filter(d ->
                    (d.getFullName() != null && d.getFullName().toLowerCase().contains(q))
                            || (d.getPhone() != null && d.getPhone().toLowerCase().contains(q))
                            || (d.getLicensePlate() != null && d.getLicensePlate().toLowerCase().contains(q))
                            || (d.getArea() != null && d.getArea().toLowerCase().contains(q))
            ).toList();
        }
        return list.stream().map(this::toResponse).toList();
    }

    public DriverResponse getById(Long id) {
        Driver driver = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài xế: " + id));
        return toResponse(driver);
    }

    public DriverResponse create(DriverRequest request) {
        Driver driver = new Driver();
        driver.setFullName(request.fullName());
        driver.setPhone(request.phone());
        driver.setLicensePlate(request.licensePlate());
        driver.setVehicleType((request.vehicleType() == null || request.vehicleType().isBlank()) ? "MOTORBIKE" : request.vehicleType());
        driver.setArea(request.area());
        driver.setStatus((request.status() == null || request.status().isBlank()) ? "AVAILABLE" : request.status());
        Driver saved = driverRepository.save(driver);
        log.info("Đã thêm tài xế mới: {} ({})", saved.getFullName(), saved.getLicensePlate());
        return toResponse(saved);
    }

    public boolean claim(Long id, Long deliveryId) {
        return driverRepository.claim(id, deliveryId) == 1;
    }

    public void release(Long id, Long deliveryId) {
        driverRepository.release(id, deliveryId);
    }

    public DriverResponse update(Long id, DriverRequest request) {
        Driver existing = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài xế: " + id));
        existing.setFullName(request.fullName());
        existing.setPhone(request.phone());
        existing.setLicensePlate(request.licensePlate());
        if (request.vehicleType() != null && !request.vehicleType().isBlank()) {
            existing.setVehicleType(request.vehicleType());
        }
        existing.setArea(request.area());
        if (request.status() != null && !request.status().isBlank()) {
            if (existing.getActiveDeliveryId() == null) existing.setStatus(request.status());
        }
        return toResponse(driverRepository.save(existing));
    }

    public void delete(Long id) {
        Driver existing = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài xế: " + id));
        if ("BUSY".equalsIgnoreCase(existing.getStatus())) {
            throw new IllegalStateException("Không thể xóa tài xế đang giao hàng (BUSY)");
        }
        driverRepository.delete(existing);
    }
}
