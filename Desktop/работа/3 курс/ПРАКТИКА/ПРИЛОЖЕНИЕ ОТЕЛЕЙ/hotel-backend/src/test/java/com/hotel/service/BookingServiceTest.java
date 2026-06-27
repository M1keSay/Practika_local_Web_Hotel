package com.hotel.service;

import com.hotel.dto.BookingDto;
import com.hotel.model.*;
import com.hotel.repository.BookingRepository;
import com.hotel.repository.RoomRepository;
import com.hotel.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit-тесты для BookingService.
 * Покрывают создание, получение, отмену бронирований и валидацию дат.
 */
@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private BookingService bookingService;

    private User testUser;
    private Hotel testHotel;
    private Room testRoom;
    private Booking testBooking;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .username("testuser")
                .email("test@test.com")
                .passwordHash("encoded_password")
                .firstName("Тест")
                .lastName("Пользователь")
                .role(User.Role.CLIENT)
                .createdAt(LocalDateTime.now())
                .build();

        testHotel = Hotel.builder()
                .id(1L)
                .name("Тестовый Отель")
                .city("Москва")
                .address("ул. Тестовая, 1")
                .starRating(4)
                .active(true)
                .createdAt(LocalDateTime.now())
                .build();

        testRoom = Room.builder()
                .id(1L)
                .hotel(testHotel)
                .roomNumber("101")
                .roomType(Room.RoomType.STANDARD)
                .capacity(2)
                .pricePerNight(BigDecimal.valueOf(5000))
                .available(true)
                .build();

        testBooking = Booking.builder()
                .id(1L)
                .user(testUser)
                .room(testRoom)
                .checkInDate(LocalDate.now().plusDays(1))
                .checkOutDate(LocalDate.now().plusDays(3))
                .status(Booking.BookingStatus.CONFIRMED)
                .totalPrice(BigDecimal.valueOf(10000))
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("createBooking — успешное создание бронирования")
    void createBooking_ValidData_ReturnsBooking() {
        BookingDto dto = new BookingDto();
        dto.setRoomId(1L);
        dto.setCheckInDate(LocalDate.now().plusDays(1));
        dto.setCheckOutDate(LocalDate.now().plusDays(3));

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(roomRepository.findById(1L)).thenReturn(Optional.of(testRoom));
        when(roomRepository.findAvailableRooms(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(testRoom));
        when(bookingRepository.save(any(Booking.class))).thenReturn(testBooking);

        BookingDto result = bookingService.createBooking(dto, "testuser");

        assertNotNull(result);
        assertEquals(1L, result.getRoomId());
        assertEquals("CONFIRMED", result.getStatus());
        verify(bookingRepository, times(1)).save(any(Booking.class));
    }

    @Test
    @DisplayName("createBooking — ошибка при недоступном номере")
    void createBooking_UnavailableRoom_ThrowsException() {
        BookingDto dto = new BookingDto();
        dto.setRoomId(1L);
        dto.setCheckInDate(LocalDate.now().plusDays(1));
        dto.setCheckOutDate(LocalDate.now().plusDays(3));

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(roomRepository.findById(1L)).thenReturn(Optional.of(testRoom));
        when(roomRepository.findAvailableRooms(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of()); // Пустой список — номер недоступен

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(dto, "testuser"));
        assertEquals("Номер недоступен на выбранные даты", exception.getMessage());
    }

    @Test
    @DisplayName("createBooking — ошибка при некорректных датах")
    void createBooking_InvalidDates_ThrowsException() {
        BookingDto dto = new BookingDto();
        dto.setRoomId(1L);
        dto.setCheckInDate(LocalDate.now().plusDays(3));
        dto.setCheckOutDate(LocalDate.now().plusDays(1)); // Выезд раньше заезда

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(roomRepository.findById(1L)).thenReturn(Optional.of(testRoom));
        when(roomRepository.findAvailableRooms(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(testRoom));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(dto, "testuser"));
        assertEquals("Дата выезда должна быть позже даты заезда", exception.getMessage());
    }

    @Test
    @DisplayName("getMyBookings — возвращает бронирования пользователя")
    void getMyBookings_ExistingUser_ReturnsBookings() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(bookingRepository.findByUserIdOrderByCreatedAtDesc(1L))
                .thenReturn(List.of(testBooking));

        List<BookingDto> result = bookingService.getMyBookings("testuser");

        assertEquals(1, result.size());
        assertEquals("testuser", result.get(0).getUsername());
    }

    @Test
    @DisplayName("getMyBookings — ошибка при несуществующем пользователе")
    void getMyBookings_NonExistingUser_ThrowsException() {
        when(userRepository.findByUsername("unknown")).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class,
                () -> bookingService.getMyBookings("unknown"));
    }

    @Test
    @DisplayName("cancelBooking — успешная отмена")
    void cancelBooking_OwnBooking_CancelsSuccessfully() {
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(testBooking);

        BookingDto result = bookingService.cancelBooking(1L, "testuser");

        assertEquals(Booking.BookingStatus.CANCELLED, testBooking.getStatus());
        verify(bookingRepository, times(1)).save(testBooking);
    }

    @Test
    @DisplayName("cancelBooking — ошибка при отмене чужого бронирования")
    void cancelBooking_OtherUserBooking_ThrowsException() {
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> bookingService.cancelBooking(1L, "otheruser"));
        assertEquals("Нет доступа к данному бронированию", exception.getMessage());
    }

    @Test
    @DisplayName("cancelBooking — ошибка при повторной отмене")
    void cancelBooking_AlreadyCancelled_ThrowsException() {
        testBooking.setStatus(Booking.BookingStatus.CANCELLED);
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> bookingService.cancelBooking(1L, "testuser"));
        assertEquals("Бронирование уже отменено", exception.getMessage());
    }

    @Test
    @DisplayName("getAllBookings — возвращает все бронирования")
    void getAllBookings_ReturnsAllBookings() {
        Booking booking2 = Booking.builder()
                .id(2L)
                .user(testUser)
                .room(testRoom)
                .checkInDate(LocalDate.now().plusDays(5))
                .checkOutDate(LocalDate.now().plusDays(7))
                .status(Booking.BookingStatus.PENDING)
                .totalPrice(BigDecimal.valueOf(10000))
                .createdAt(LocalDateTime.now())
                .build();

        when(bookingRepository.findAllByOrderByCreatedAtDesc())
                .thenReturn(Arrays.asList(testBooking, booking2));

        List<BookingDto> result = bookingService.getAllBookings();

        assertEquals(2, result.size());
    }

    @Test
    @DisplayName("updateBookingStatus — обновляет статус бронирования")
    void updateBookingStatus_ValidStatus_UpdatesSuccessfully() {
        when(bookingRepository.findById(1L)).thenReturn(Optional.of(testBooking));
        when(bookingRepository.save(any(Booking.class))).thenReturn(testBooking);

        BookingDto result = bookingService.updateBookingStatus(1L, "COMPLETED");

        assertEquals(Booking.BookingStatus.COMPLETED, testBooking.getStatus());
        verify(bookingRepository, times(1)).save(testBooking);
    }

    @Test
    @DisplayName("createBooking — расчёт стоимости корректен (цена × ночей)")
    void createBooking_CalculatesTotalPrice_Correctly() {
        BookingDto dto = new BookingDto();
        dto.setRoomId(1L);
        dto.setCheckInDate(LocalDate.of(2025, 7, 1));
        dto.setCheckOutDate(LocalDate.of(2025, 7, 4)); // 3 ночи

        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(roomRepository.findById(1L)).thenReturn(Optional.of(testRoom));
        when(roomRepository.findAvailableRooms(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(List.of(testRoom));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> {
            Booking saved = invocation.getArgument(0);
            saved.setId(10L);
            saved.setCreatedAt(LocalDateTime.now());
            return saved;
        });

        BookingDto result = bookingService.createBooking(dto, "testuser");

        // 5000 руб/ночь × 3 ночи = 15000 руб
        assertEquals(BigDecimal.valueOf(15000), result.getTotalPrice());
    }
}
