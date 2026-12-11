package com.example.customerservice.service;

import com.example.customerservice.dto.CustomerRequest;
import com.example.customerservice.dto.CustomerResponse;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.exception.ResourceNotFoundException;
import com.example.customerservice.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    private CustomerResponse toResponse(Customer c) {
        return new CustomerResponse(c.getId(), c.getName(), c.getPhone(), c.getEmail(), c.getDefaultAddress(), c.getType());
    }

    public List<CustomerResponse> getAll(String keyword) {
        List<Customer> list = repository.findAll();
        if (keyword != null && !keyword.isBlank()) {
            String q = keyword.trim().toLowerCase();
            list = list.stream().filter(c ->
                    (c.getName() != null && c.getName().toLowerCase().contains(q))
                            || (c.getPhone() != null && c.getPhone().toLowerCase().contains(q))
                            || (c.getEmail() != null && c.getEmail().toLowerCase().contains(q))
                            || (c.getDefaultAddress() != null && c.getDefaultAddress().toLowerCase().contains(q))
            ).toList();
        }
        return list.stream().map(this::toResponse).toList();
    }

    public CustomerResponse getById(Long id) {
        Customer c = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        return toResponse(c);
    }

    public CustomerResponse create(CustomerRequest req) {
        Customer c = new Customer();
        c.setName(req.name());
        c.setPhone(req.phone());
        c.setEmail(req.email());
        c.setDefaultAddress(req.defaultAddress());
        c.setType((req.type() == null || req.type().isBlank()) ? "SHOP" : req.type());
        return toResponse(repository.save(c));
    }

    public CustomerResponse update(Long id, CustomerRequest req) {
        Customer existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        existing.setName(req.name());
        existing.setPhone(req.phone());
        existing.setEmail(req.email());
        existing.setDefaultAddress(req.defaultAddress());
        if (req.type() != null && !req.type().isBlank()) existing.setType(req.type());
        return toResponse(repository.save(existing));
    }

    public void delete(Long id) {
        Customer existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        repository.delete(existing);
    }
}
