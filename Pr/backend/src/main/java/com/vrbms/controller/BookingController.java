package com.vrbms.controller;

import com.vrbms.dto.BookingRequest;
import com.vrbms.dto.PriceQuote;
import com.vrbms.model.Booking;
import com.vrbms.service.BookingService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService service;

    public BookingController(BookingService service) { this.service = service; }

    @GetMapping
    public List<Booking> all() { return service.findAll(); }

    @GetMapping("/customer/{customerId}")
    public List<Booking> byCustomer(@PathVariable Long customerId) { return service.findByCustomer(customerId); }

    @GetMapping("/quote")
    public PriceQuote quote(@RequestParam Long vehicleId,
                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end,
                            @RequestParam(required = false) String promo) {
        return service.quote(vehicleId, start, end, promo);
    }

    @GetMapping("/{id}")
    public Booking one(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Booking create(@Valid @RequestBody BookingRequest req) { return service.create(req); }

    @PutMapping("/{id}/extend")
    public Booking extend(@PathVariable Long id,
                          @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate newEndDate) {
        return service.extend(id, newEndDate);
    }

    @PutMapping("/{id}/cancel")
    public Booking cancel(@PathVariable Long id) { return service.cancel(id); }

    @PutMapping("/{id}/complete")
    public Booking complete(@PathVariable Long id) { return service.complete(id); }
}
