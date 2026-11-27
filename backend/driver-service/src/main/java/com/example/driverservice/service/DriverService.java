package com.example.driverservice.service;

import com.example.driverservice.dto.DriverRequest;
import com.example.driverservice.dto.DriverResponse;
import com.example.driverservice.entity.Driver;
import com.example.driverservice.exception.ResourceNotFoundException;
import com.example.driverservice.repository.DriverRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DriverService {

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

    public List<DriverResponse> getAll(String status) {
        List<Driver> list = (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL"))
                ? driverRepository.findByStatus(status.toUpperCase())
                : driverRepository.findAll();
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
        return toResponse(driverRepository.save(driver));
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
            existing.setStatus(request.status());
        }
        return toResponse(driverRepository.save(existing));
    }

    public void delete(Long id) {
        Driver existing = driverRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài xế: " + id));
        driverRepository.delete(existing);
    }
}
