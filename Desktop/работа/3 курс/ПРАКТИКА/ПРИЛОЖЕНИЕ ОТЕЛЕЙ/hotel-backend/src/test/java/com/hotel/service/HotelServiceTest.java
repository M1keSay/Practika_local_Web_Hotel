package com.hotel.service;

import com.hotel.dto.HotelDto;
import com.hotel.model.Hotel;
import com.hotel.repository.HotelRepository;
import com.hotel.repository.ReviewRepository;
import com.hotel.repository.RoomRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit-тесты для HotelService.
 * Покрывают CRUD операции и поиск/фильтрацию отелей.
 */
@ExtendWith(MockitoExtension.class)
class HotelServiceTest {

    @Mock
    private HotelRepository hotelRepository;

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private RoomRepository roomRepository;

    @InjectMocks
    private HotelService hotelService;

    private Hotel hotel1;
    private Hotel hotel2;

    @BeforeEach
    void setUp() {
        hotel1 = Hotel.builder()
                .id(1L)
                .name("Отель Москва")
                .description("Роскошный отель в центре Москвы")
                .city("Москва")
                .address("ул. Тверская, 10")
                .starRating(5)
                .phone("+7-495-111-2233")
                .email("info@hotel-moscow.ru")
                .imageUrl("https://example.com/moscow.jpg")
                .active(true)
                .createdAt(LocalDateTime.now())
                .build();

        hotel2 = Hotel.builder()
                .id(2L)
                .name("Отель Санкт-Петербург")
                .description("Отель с видом на Неву")
                .city("Санкт-Петербург")
                .address("Невский проспект, 20")
                .starRating(4)
                .phone("+7-812-222-3344")
                .email("info@hotel-spb.ru")
                .imageUrl("https://example.com/spb.jpg")
                .active(true)
                .createdAt(LocalDateTime.now())
                .build();
    }

    @Test
    @DisplayName("getAllHotels — возвращает список активных отелей")
    void getAllHotels_ReturnsActiveHotels() {
        when(hotelRepository.findByActiveTrue()).thenReturn(Arrays.asList(hotel1, hotel2));
        when(reviewRepository.findAverageRatingByHotelId(anyLong())).thenReturn(4.5);
        when(roomRepository.findMinPriceByHotelId(anyLong())).thenReturn(BigDecimal.valueOf(5000));

        List<HotelDto> result = hotelService.getAllHotels();

        assertEquals(2, result.size());
        assertEquals("Отель Москва", result.get(0).getName());
        assertEquals("Отель Санкт-Петербург", result.get(1).getName());
        verify(hotelRepository, times(1)).findByActiveTrue();
    }

    @Test
    @DisplayName("getHotelById — возвращает отель по ID")
    void getHotelById_ExistingId_ReturnsHotel() {
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(hotel1));
        when(reviewRepository.findAverageRatingByHotelId(1L)).thenReturn(4.8);
        when(roomRepository.findMinPriceByHotelId(1L)).thenReturn(BigDecimal.valueOf(7000));

        HotelDto result = hotelService.getHotelById(1L);

        assertNotNull(result);
        assertEquals("Отель Москва", result.getName());
        assertEquals("Москва", result.getCity());
        assertEquals(5, result.getStarRating());
        assertEquals(4.8, result.getAverageRating());
    }

    @Test
    @DisplayName("getHotelById — выбрасывает исключение при несуществующем ID")
    void getHotelById_NonExistingId_ThrowsException() {
        when(hotelRepository.findById(99L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> hotelService.getHotelById(99L));
        assertEquals("Отель не найден", exception.getMessage());
    }

    @Test
    @DisplayName("createHotel — успешно создаёт отель")
    void createHotel_ValidDto_ReturnsCreatedHotel() {
        HotelDto dto = new HotelDto();
        dto.setName("Новый Отель");
        dto.setCity("Казань");
        dto.setAddress("ул. Баумана, 5");
        dto.setStarRating(3);
        dto.setPhone("+7-843-333-4455");
        dto.setEmail("info@new-hotel.ru");

        Hotel savedHotel = Hotel.builder()
                .id(3L)
                .name("Новый Отель")
                .city("Казань")
                .address("ул. Баумана, 5")
                .starRating(3)
                .phone("+7-843-333-4455")
                .email("info@new-hotel.ru")
                .active(true)
                .createdAt(LocalDateTime.now())
                .build();

        when(hotelRepository.save(any(Hotel.class))).thenReturn(savedHotel);
        when(reviewRepository.findAverageRatingByHotelId(3L)).thenReturn(null);
        when(roomRepository.findMinPriceByHotelId(3L)).thenReturn(null);

        HotelDto result = hotelService.createHotel(dto);

        assertNotNull(result);
        assertEquals("Новый Отель", result.getName());
        assertEquals("Казань", result.getCity());
        assertEquals(3, result.getStarRating());
        assertTrue(result.getActive());
        verify(hotelRepository, times(1)).save(any(Hotel.class));
    }

    @Test
    @DisplayName("updateHotel — обновляет данные отеля")
    void updateHotel_ValidDto_ReturnsUpdatedHotel() {
        HotelDto dto = new HotelDto();
        dto.setName("Обновлённый Отель");
        dto.setCity("Москва");
        dto.setAddress("ул. Новая, 15");
        dto.setStarRating(4);

        when(hotelRepository.findById(1L)).thenReturn(Optional.of(hotel1));
        when(hotelRepository.save(any(Hotel.class))).thenReturn(hotel1);
        when(reviewRepository.findAverageRatingByHotelId(1L)).thenReturn(4.5);
        when(roomRepository.findMinPriceByHotelId(1L)).thenReturn(BigDecimal.valueOf(5000));

        HotelDto result = hotelService.updateHotel(1L, dto);

        assertNotNull(result);
        verify(hotelRepository, times(1)).findById(1L);
        verify(hotelRepository, times(1)).save(any(Hotel.class));
    }

    @Test
    @DisplayName("deleteHotel — мягкое удаление (деактивация)")
    void deleteHotel_ExistingId_SetsActiveFalse() {
        when(hotelRepository.findById(1L)).thenReturn(Optional.of(hotel1));
        when(hotelRepository.save(any(Hotel.class))).thenReturn(hotel1);

        hotelService.deleteHotel(1L);

        assertFalse(hotel1.getActive());
        verify(hotelRepository, times(1)).save(hotel1);
    }

    @Test
    @DisplayName("deleteHotel — выбрасывает исключение при несуществующем ID")
    void deleteHotel_NonExistingId_ThrowsException() {
        when(hotelRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> hotelService.deleteHotel(99L));
    }

    @Test
    @DisplayName("searchHotels — поиск по городу и рейтингу")
    void searchHotels_ByCityAndStars_ReturnsFilteredResults() {
        when(hotelRepository.searchHotels("Москва", 4, null))
                .thenReturn(List.of(hotel1));
        when(reviewRepository.findAverageRatingByHotelId(anyLong())).thenReturn(4.5);
        when(roomRepository.findMinPriceByHotelId(anyLong())).thenReturn(BigDecimal.valueOf(5000));

        List<HotelDto> result = hotelService.searchHotels("Москва", 4, null);

        assertEquals(1, result.size());
        assertEquals("Москва", result.get(0).getCity());
    }
}
