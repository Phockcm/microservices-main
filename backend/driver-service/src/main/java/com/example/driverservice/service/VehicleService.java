package com.example.driverservice.service;

import com.example.driverservice.dto.VehicleRequest;
import com.example.driverservice.dto.VehicleResponse;
import com.example.driverservice.entity.Vehicle;
import com.example.driverservice.exception.ResourceNotFoundException;
import com.example.driverservice.repository.VehicleRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public VehicleService(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    private VehicleResponse toResponse(Vehicle v) {
        return new VehicleResponse(v.getId(), v.getLicensePlate(), v.getVehicleType(), v.getBrand(), v.getCapacityKg());
    }

    public List<VehicleResponse> getAll() {
        return vehicleRepository.findAll().stream().map(this::toResponse).toList();
    }

    public VehicleResponse getById(Long id) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phương tiện: " + id));
        return toResponse(v);
    }

    public VehicleResponse create(VehicleRequest req) {
        Vehicle v = new Vehicle();
        v.setLicensePlate(req.licensePlate());
        v.setVehicleType(req.vehicleType());
        v.setBrand(req.brand());
        v.setCapacityKg(req.capacityKg() != null ? req.capacityKg() : new BigDecimal("50.00"));
        return toResponse(vehicleRepository.save(v));
    }

    public VehicleResponse update(Long id, VehicleRequest req) {
        Vehicle existing = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phương tiện: " + id));
        existing.setLicensePlate(req.licensePlate());
        existing.setVehicleType(req.vehicleType());
        existing.setBrand(req.brand());
        if (req.capacityKg() != null) existing.setCapacityKg(req.capacityKg());
        return toResponse(vehicleRepository.save(existing));
    }

    public void delete(Long id) {
        Vehicle existing = vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy phương tiện: " + id));
        vehicleRepository.delete(existing);
    }
}
