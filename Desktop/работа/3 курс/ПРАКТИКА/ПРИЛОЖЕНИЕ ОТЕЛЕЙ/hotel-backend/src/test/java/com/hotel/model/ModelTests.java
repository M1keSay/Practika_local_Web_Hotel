package com.hotel.model;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit-тесты для модельных классов.
 * Проверяют Builder-паттерн, значения по умолчанию и перечисления.
 */
class ModelTests {

    @Test
    @DisplayName("Hotel — Builder корректно создаёт объект")
    void hotel_Builder_CreatesObject() {
        Hotel hotel = Hotel.builder()
                .id(1L)
                .name("Тестовый Отель")
                .city("Москва")
                .address("ул. Тестовая, 1")
                .starRating(5)
                .active(true)
                .build();

        assertEquals("Тестовый Отель", hotel.getName());
        assertEquals("Москва", hotel.getCity());
        assertEquals(5, hotel.getStarRating());
        assertTrue(hotel.getActive());
    }

    @Test
    @DisplayName("User — роли CLIENT, ADMIN, MANAGER доступны")
    void user_Roles_AllAvailable() {
        assertEquals(3, User.Role.values().length);
        assertNotNull(User.Role.valueOf("CLIENT"));
        assertNotNull(User.Role.valueOf("ADMIN"));
        assertNotNull(User.Role.valueOf("MANAGER"));
    }

    @Test
    @DisplayName("User — Builder с ролью CLIENT")
    void user_Builder_WithClientRole() {
        User user = User.builder()
                .id(1L)
                .username("testuser")
                .email("test@test.com")
                .passwordHash("hash")
                .role(User.Role.CLIENT)
                .build();

        assertEquals("testuser", user.getUsername());
        assertEquals(User.Role.CLIENT, user.getRole());
    }

    @Test
    @DisplayName("Room — все типы номеров доступны")
    void room_RoomTypes_AllAvailable() {
        assertEquals(4, Room.RoomType.values().length);
        assertNotNull(Room.RoomType.valueOf("STANDARD"));
        assertNotNull(Room.RoomType.valueOf("SUPERIOR"));
        assertNotNull(Room.RoomType.valueOf("DELUXE"));
        assertNotNull(Room.RoomType.valueOf("SUITE"));
    }

    @Test
    @DisplayName("Room — Builder создаёт корректный объект")
    void room_Builder_CreatesValidRoom() {
        Room room = Room.builder()
                .id(1L)
                .roomNumber("101")
                .roomType(Room.RoomType.DELUXE)
                .capacity(3)
                .pricePerNight(BigDecimal.valueOf(8000))
                .available(true)
                .build();

        assertEquals("101", room.getRoomNumber());
        assertEquals(Room.RoomType.DELUXE, room.getRoomType());
        assertEquals(3, room.getCapacity());
        assertEquals(BigDecimal.valueOf(8000), room.getPricePerNight());
        assertTrue(room.getAvailable());
    }

    @Test
    @DisplayName("Booking — все статусы доступны")
    void booking_Statuses_AllAvailable() {
        assertEquals(4, Booking.BookingStatus.values().length);
        assertNotNull(Booking.BookingStatus.valueOf("PENDING"));
        assertNotNull(Booking.BookingStatus.valueOf("CONFIRMED"));
        assertNotNull(Booking.BookingStatus.valueOf("CANCELLED"));
        assertNotNull(Booking.BookingStatus.valueOf("COMPLETED"));
    }

    @Test
    @DisplayName("Booking — Builder корректно создаёт объект")
    void booking_Builder_CreatesValidBooking() {
        User user = User.builder().id(1L).username("user").build();
        Room room = Room.builder().id(1L).roomNumber("101").build();

        Booking booking = Booking.builder()
                .id(1L)
                .user(user)
                .room(room)
                .checkInDate(LocalDate.of(2025, 7, 1))
                .checkOutDate(LocalDate.of(2025, 7, 5))
                .status(Booking.BookingStatus.CONFIRMED)
                .totalPrice(BigDecimal.valueOf(20000))
                .specialRequests("Без завтрака")
                .build();

        assertEquals(LocalDate.of(2025, 7, 1), booking.getCheckInDate());
        assertEquals(LocalDate.of(2025, 7, 5), booking.getCheckOutDate());
        assertEquals(Booking.BookingStatus.CONFIRMED, booking.getStatus());
        assertEquals(BigDecimal.valueOf(20000), booking.getTotalPrice());
        assertEquals("Без завтрака", booking.getSpecialRequests());
    }

    @Test
    @DisplayName("Hotel — Setter/Getter работают корректно")
    void hotel_SetterGetter_WorkCorrectly() {
        Hotel hotel = new Hotel();
        hotel.setName("Тест");
        hotel.setCity("Москва");
        hotel.setStarRating(3);
        hotel.setActive(false);

        assertEquals("Тест", hotel.getName());
        assertEquals("Москва", hotel.getCity());
        assertEquals(3, hotel.getStarRating());
        assertFalse(hotel.getActive());
    }

    @Test
    @DisplayName("Review — Builder создаёт корректный объект")
    void review_Builder_CreatesValidReview() {
        User user = User.builder().id(1L).username("reviewer").build();
        Hotel hotel = Hotel.builder().id(1L).name("Отель").build();

        Review review = Review.builder()
                .id(1L)
                .user(user)
                .hotel(hotel)
                .rating(5)
                .comment("Отличный отель!")
                .build();

        assertEquals(5, review.getRating());
        assertEquals("Отличный отель!", review.getComment());
        assertEquals("reviewer", review.getUser().getUsername());
    }
}
