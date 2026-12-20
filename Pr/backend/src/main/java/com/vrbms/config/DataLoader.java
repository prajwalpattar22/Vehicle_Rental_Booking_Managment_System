package com.vrbms.config;

import com.vrbms.model.*;
import com.vrbms.repository.BookingRepository;
import com.vrbms.repository.CustomerRepository;
import com.vrbms.repository.VehicleRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Inserts demo data the first time the app starts with an empty database. */
@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner seed(VehicleRepository vehicles, CustomerRepository customers, BookingRepository bookings) {
        return args -> {
            if (vehicles.count() > 0) return;

            List<Vehicle> vs = List.of(
                vehicle("KA01AB1234", "Maruti", "Swift", VehicleType.CAR, 5, "1500", "Petrol"),
                vehicle("KA02CD5678", "Hyundai", "Creta", VehicleType.SUV, 5, "2800", "Diesel"),
                vehicle("KA03EF9012", "Royal Enfield", "Classic 350", VehicleType.BIKE, 2, "900", "Petrol"),
                vehicle("KA04GH3456", "Toyota", "Innova", VehicleType.VAN, 7, "3500", "Diesel"),
                vehicle("KA05IJ7890", "Tata", "Nexon EV", VehicleType.SUV, 5, "3200", "Electric"),
                vehicle("KA06KL2345", "Honda", "City", VehicleType.CAR, 5, "2200", "Petrol"),
                vehicle("KA07MN6789", "TVS", "Apache RTR", VehicleType.BIKE, 2, "700", "Petrol"),
                vehicle("KA08OP1122", "Tata", "Ace Gold", VehicleType.TRUCK, 2, "2600", "CNG"));
            vs = vehicles.saveAll(vs);

            List<Customer> cs = customers.saveAll(List.of(
                customer("Demo Customer", "demo@example.com", "9876543210", "DL-0420110012345"),
                customer("Priya Sharma", "priya@example.com", "9845012345", "KA-0520190054321"),
                customer("Arjun Rao", "arjun@example.com", "9900112233", "KA-0120180098765")));

            // a few past/current bookings so the dashboard charts have something to show
            LocalDate today = LocalDate.now();
            for (int i = 1; i <= 4; i++) {
                LocalDate s = today.minusMonths(i).withDayOfMonth(5);
                bookings.save(booking(vs.get(i % vs.size()), cs.get(i % cs.size()), s, s.plusDays(2 + i), BookingStatus.COMPLETED));
            }
            bookings.save(booking(vs.get(1), cs.get(1), today.minusDays(1), today.plusDays(2), BookingStatus.BOOKED));
        };
    }

    private Vehicle vehicle(String reg, String make, String model, VehicleType t, int seats, String rate, String fuel) {
        Vehicle v = new Vehicle();
        v.setRegistrationNumber(reg);
        v.setMake(make);
        v.setModel(model);
        v.setType(t);
        v.setSeats(seats);
        v.setDailyRate(new BigDecimal(rate));
        v.setFuelType(fuel);
        v.setAvailable(true);
        return v;
    }

    private Customer customer(String name, String email, String phone, String dl) {
        Customer c = new Customer();
        c.setName(name);
        c.setEmail(email);
        c.setPhone(phone);
        c.setDrivingLicense(dl);
        return c;
    }

    private Booking booking(Vehicle v, Customer c, LocalDate s, LocalDate e, BookingStatus st) {
        Booking b = new Booking();
        b.setVehicle(v);
        b.setCustomer(c);
        b.setStartDate(s);
        b.setEndDate(e);
        long days = java.time.temporal.ChronoUnit.DAYS.between(s, e) + 1;
        b.setTotalAmount(v.getDailyRate().multiply(BigDecimal.valueOf(days)));
        b.setDiscountAmount(BigDecimal.ZERO);
        b.setStatus(st);
        return b;
    }
}
