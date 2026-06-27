package com.hotel.repository;

import com.hotel.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Booking> findByRoomIdAndStatusNot(Long roomId, Booking.BookingStatus status);
    List<Booking> findAllByOrderByCreatedAtDesc();
}
