package com.vrbms.service;

import com.vrbms.dto.BookingRequest;
import com.vrbms.dto.PriceQuote;
import com.vrbms.exception.BadRequestException;
import com.vrbms.exception.ResourceNotFoundException;
import com.vrbms.model.Booking;
import com.vrbms.model.BookingStatus;
import com.vrbms.model.Customer;
import com.vrbms.model.Vehicle;
import com.vrbms.repository.BookingRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    /** Demo promo codes -> discount percent. */
    private static final Map<String, Integer> PROMOS =
            Map.of("WELCOME10", 10, "WEEKEND15", 15, "FESTIVE20", 20);

    private final BookingRepository bookingRepo;
    private final VehicleService vehicleService;
    private final CustomerService customerService;

    public BookingService(BookingRepository bookingRepo, VehicleService vehicleService,
                          CustomerService customerService) {
        this.bookingRepo = bookingRepo;
        this.vehicleService = vehicleService;
        this.customerService = customerService;
    }

    public List<Booking> findAll() { return bookingRepo.findAllByOrderByIdDesc(); }

    public List<Booking> findByCustomer(Long customerId) {
        customerService.findById(customerId);
        return bookingRepo.findByCustomerIdOrderByIdDesc(customerId);
    }

    public Booking findById(Long id) {
        return bookingRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + id));
    }

    /** Price breakdown: long rentals (7+ days) get 10% off; a promo code can give more (best one wins). */
    public PriceQuote quote(Long vehicleId, LocalDate start, LocalDate end, String promo) {
        if (end.isBefore(start)) throw new BadRequestException("End date cannot be before start date");
        Vehicle v = vehicleService.findById(vehicleId);

        long days = ChronoUnit.DAYS.between(start, end) + 1;
        BigDecimal subtotal = v.getDailyRate().multiply(BigDecimal.valueOf(days));

        int percent = 0;
        String reason = null;
        String appliedPromo = null;

        if (days >= 7) {
            percent = 10;
            reason = "Long rental (7+ days): 10% off";
        }
        if (promo != null && !promo.isBlank()) {
            String code = promo.trim().toUpperCase();
            Integer p = PROMOS.get(code);
            if (p == null) throw new BadRequestException("Invalid promo code");
            appliedPromo = code;
            if (p >= percent) {
                percent = p;
                reason = "Promo " + code + ": " + p + "% off";
            }
        }

        BigDecimal discount = subtotal.multiply(BigDecimal.valueOf(percent))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return new PriceQuote(days, v.getDailyRate(), subtotal, percent, discount,
                subtotal.subtract(discount), reason, appliedPromo);
    }

    @Transactional
    public Booking create(BookingRequest req) {
        LocalDate start = req.getStartDate();
        LocalDate end = req.getEndDate();
        if (end.isBefore(start)) throw new BadRequestException("End date cannot be before start date");
        if (start.isBefore(LocalDate.now())) throw new BadRequestException("Start date cannot be in the past");

        Vehicle vehicle = vehicleService.findById(req.getVehicleId());
        Customer customer = customerService.findById(req.getCustomerId());

        if (!vehicle.isAvailable())
            throw new BadRequestException("Vehicle is currently not available for rent");
        if (bookingRepo.countOverlapping(vehicle.getId(), start, end) > 0)
            throw new BadRequestException("Vehicle is already booked for the selected dates");

        PriceQuote q = quote(vehicle.getId(), start, end, req.getPromoCode());

        Booking b = new Booking();
        b.setVehicle(vehicle);
        b.setCustomer(customer);
        b.setStartDate(start);
        b.setEndDate(end);
        b.setTotalAmount(q.total());
        b.setDiscountAmount(q.discountAmount());
        b.setPromoCode(q.promoCode());
        b.setStatus(BookingStatus.BOOKED);
        return bookingRepo.save(b);
    }

    /** Extend the return date of an active booking if the vehicle is still free. */
    @Transactional
    public Booking extend(Long id, LocalDate newEnd) {
        Booking b = findById(id);
        if (b.getStatus() != BookingStatus.BOOKED)
            throw new BadRequestException("Only active bookings can be extended");
        if (!newEnd.isAfter(b.getEndDate()))
            throw new BadRequestException("New end date must be after the current end date");
        if (bookingRepo.countOverlappingExcluding(b.getVehicle().getId(), b.getStartDate(), newEnd, b.getId()) > 0)
            throw new BadRequestException("Vehicle is booked by someone else during the extension period");

        PriceQuote q = quote(b.getVehicle().getId(), b.getStartDate(), newEnd, b.getPromoCode());
        b.setEndDate(newEnd);
        b.setTotalAmount(q.total());
        b.setDiscountAmount(q.discountAmount());
        return bookingRepo.save(b);
    }

    @Transactional
    public Booking cancel(Long id) {
        Booking b = findById(id);
        if (b.getStatus() != BookingStatus.BOOKED)
            throw new BadRequestException("Only active bookings can be cancelled");
        b.setStatus(BookingStatus.CANCELLED);
        return bookingRepo.save(b);
    }

    @Transactional
    public Booking complete(Long id) {
        Booking b = findById(id);
        if (b.getStatus() != BookingStatus.BOOKED)
            throw new BadRequestException("Only active bookings can be completed");
        b.setStatus(BookingStatus.COMPLETED);
        return bookingRepo.save(b);
    }
}
