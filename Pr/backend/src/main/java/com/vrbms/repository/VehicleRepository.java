package com.vrbms.repository;

import com.vrbms.model.Vehicle;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    boolean existsByRegistrationNumber(String registrationNumber);

    /** Vehicles that are rentable and have no active booking overlapping [start, end]. */
    @Query("select v from Vehicle v where v.available = true and v.id not in (" +
           "select b.vehicle.id from Booking b where b.status = com.vrbms.model.BookingStatus.BOOKED " +
           "and b.startDate <= :end and b.endDate >= :start)")
    List<Vehicle> findAvailableBetween(@Param("start") LocalDate start, @Param("end") LocalDate end);
}
