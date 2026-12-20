package com.vrbms.service;

import com.vrbms.exception.BadRequestException;
import com.vrbms.exception.ResourceNotFoundException;
import com.vrbms.model.Customer;
import com.vrbms.repository.CustomerRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CustomerService {

    private final CustomerRepository repo;

    public CustomerService(CustomerRepository repo) { this.repo = repo; }

    public List<Customer> findAll() { return repo.findAll(); }

    public Customer findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
    }

    public Customer create(Customer c) {
        if (repo.existsByEmail(c.getEmail())) throw new BadRequestException("Email already registered");
        c.setId(null);
        return repo.save(c);
    }

    public Customer update(Long id, Customer in) {
        Customer c = findById(id);
        c.setName(in.getName());
        c.setEmail(in.getEmail());
        c.setPhone(in.getPhone());
        c.setDrivingLicense(in.getDrivingLicense());
        return repo.save(c);
    }

    public void delete(Long id) { repo.delete(findById(id)); }
}
