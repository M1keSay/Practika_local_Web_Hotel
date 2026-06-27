package com.hotel.repository;

import com.hotel.model.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Long> {
    List<Hotel> findByActiveTrue();

    @Query("SELECT h FROM Hotel h WHERE h.active = true " +
           "AND (:city IS NULL OR LOWER(h.city) LIKE LOWER(CONCAT('%', :city, '%'))) " +
           "AND (:minStars IS NULL OR h.starRating >= :minStars) " +
           "AND (:name IS NULL OR LOWER(h.name) LIKE LOWER(CONCAT('%', :name, '%')))")
    List<Hotel> searchHotels(@Param("city") String city,
                             @Param("minStars") Integer minStars,
                             @Param("name") String name);

    List<Hotel> findByCityIgnoreCaseContaining(String city);
}
