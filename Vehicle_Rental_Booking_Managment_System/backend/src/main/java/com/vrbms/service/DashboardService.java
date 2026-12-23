package com.vrbms.service;

import com.vrbms.model.Booking;
import com.vrbms.model.BookingStatus;
import com.vrbms.model.Vehicle;
import com.vrbms.model.VehicleType;
import com.vrbms.repository.BookingRepository;
import com.vrbms.repository.CustomerRepository;
import com.vrbms.repository.VehicleRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final VehicleRepository vehicles;
    private final CustomerRepository customers;
    private final BookingRepository bookings;

    public DashboardService(VehicleRepository vehicles, CustomerRepository customers, BookingRepository bookings) {
        this.vehicles = vehicles;
        this.customers = customers;
        this.bookings = bookings;
    }

    public Map<String, Object> stats() {
        List<Vehicle> allVehicles = vehicles.findAll();
        List<Booking> allBookings = bookings.findAllByOrderByIdDesc();

        Map<String, Long> fleet = new LinkedHashMap<>();
        for (VehicleType t : VehicleType.values()) {
            fleet.put(t.name(), allVehicles.stream().filter(v -> v.getType() == t).count());
        }

        // revenue of the last 6 months (by booking start date, cancelled excluded)
        Map<String, BigDecimal> monthly = new LinkedHashMap<>();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);
        YearMonth now = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            BigDecimal sum = allBookings.stream()
                    .filter(b -> b.getStatus() != BookingStatus.CANCELLED && b.getStartDate() != null
                            && YearMonth.from(b.getStartDate()).equals(ym) && b.getTotalAmount() != null)
                    .map(Booking::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            monthly.put(ym.format(fmt), sum);
        }

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalVehicles", allVehicles.size());
        m.put("availableVehicles", allVehicles.stream().filter(Vehicle::isAvailable).count());
        m.put("rentedToday", bookings.countVehiclesRentedOn(LocalDate.now()));
        m.put("totalCustomers", customers.count());
        m.put("totalBookings", bookings.count());
        m.put("activeBookings", bookings.countByStatus(BookingStatus.BOOKED));
        m.put("completedBookings", bookings.countByStatus(BookingStatus.COMPLETED));
        m.put("cancelledBookings", bookings.countByStatus(BookingStatus.CANCELLED));
        m.put("totalRevenue", bookings.totalRevenue());
        m.put("fleetByType", fleet);
        m.put("monthlyRevenue", monthly);
        m.put("recentBookings", allBookings.stream().limit(5).toList());
        return m;
    }
}
