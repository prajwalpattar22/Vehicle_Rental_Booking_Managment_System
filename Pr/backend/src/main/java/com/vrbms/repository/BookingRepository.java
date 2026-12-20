package com.vrbms.repository;

import com.vrbms.model.Booking;
import com.vrbms.model.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findAllByOrderByIdDesc();

    List<Booking> findByCustomerIdOrderByIdDesc(Long customerId);

    long countByStatus(BookingStatus status);

    @Query("select count(b) from Booking b where b.vehicle.id = :vehicleId " +
           "and b.status = com.vrbms.model.BookingStatus.BOOKED " +
           "and b.startDate <= :end and b.endDate >= :start")
    long countOverlapping(@Param("vehicleId") Long vehicleId,
                          @Param("start") LocalDate start,
                          @Param("end") LocalDate end);

    /** Same as countOverlapping but ignores one booking (used when extending it). */
    @Query("select count(b) from Booking b where b.vehicle.id = :vehicleId and b.id <> :bookingId " +
           "and b.status = com.vrbms.model.BookingStatus.BOOKED " +
           "and b.startDate <= :end and b.endDate >= :start")
    long countOverlappingExcluding(@Param("vehicleId") Long vehicleId,
                                   @Param("start") LocalDate start,
                                   @Param("end") LocalDate end,
                                   @Param("bookingId") Long bookingId);

    @Query("select count(distinct b.vehicle.id) from Booking b " +
           "where b.status = com.vrbms.model.BookingStatus.BOOKED and b.startDate <= :d and b.endDate >= :d")
    long countVehiclesRentedOn(@Param("d") LocalDate d);

    @Query("select coalesce(sum(b.totalAmount), 0) from Booking b where b.status <> com.vrbms.model.BookingStatus.CANCELLED")
    BigDecimal totalRevenue();
}
