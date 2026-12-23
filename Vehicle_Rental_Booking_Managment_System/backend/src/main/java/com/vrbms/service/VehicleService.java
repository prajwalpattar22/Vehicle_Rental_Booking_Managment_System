package com.vrbms.service;

import com.vrbms.exception.BadRequestException;
import com.vrbms.exception.ResourceNotFoundException;
import com.vrbms.model.Vehicle;
import com.vrbms.repository.VehicleRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class VehicleService {

    private final VehicleRepository repo;

    public VehicleService(VehicleRepository repo) { this.repo = repo; }

    public List<Vehicle> findAll() { return repo.findAll(); }

    public Vehicle findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + id));
    }

    public List<Vehicle> findAvailable(LocalDate start, LocalDate end) {
        if (end.isBefore(start)) throw new BadRequestException("End date cannot be before start date");
        return repo.findAvailableBetween(start, end);
    }

    public Vehicle create(Vehicle v) {
        if (repo.existsByRegistrationNumber(v.getRegistrationNumber()))
            throw new BadRequestException("Registration number already exists");
        v.setId(null);
        return repo.save(v);
    }

    public Vehicle update(Long id, Vehicle in) {
        Vehicle v = findById(id);
        v.setRegistrationNumber(in.getRegistrationNumber());
        v.setMake(in.getMake());
        v.setModel(in.getModel());
        v.setType(in.getType());
        v.setSeats(in.getSeats());
        v.setDailyRate(in.getDailyRate());
        v.setFuelType(in.getFuelType());
        v.setAvailable(in.isAvailable());
        return repo.save(v);
    }

    public Vehicle toggleAvailability(Long id) {
        Vehicle v = findById(id);
        v.setAvailable(!v.isAvailable());
        return repo.save(v);
    }

    public void delete(Long id) {
        repo.delete(findById(id));
    }
}
