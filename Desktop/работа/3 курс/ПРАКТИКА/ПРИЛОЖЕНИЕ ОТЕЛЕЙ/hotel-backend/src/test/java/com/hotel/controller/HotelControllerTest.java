package com.hotel.controller;

import com.hotel.dto.HotelDto;
import com.hotel.service.HotelService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Unit-тесты для HotelController.
 * Проверяют логику контроллера, маршрутизацию запросов и формат ответов.
 */
@ExtendWith(MockitoExtension.class)
class HotelControllerTest {

    @Mock
    private HotelService hotelService;

    @InjectMocks
    private HotelController hotelController;

    private HotelDto hotel1;
    private HotelDto hotel2;

    @BeforeEach
    void setUp() {
        hotel1 = new HotelDto();
        hotel1.setId(1L);
        hotel1.setName("Отель Москва");
        hotel1.setCity("Москва");
        hotel1.setStarRating(5);
        hotel1.setAddress("ул. Тверская, 10");
        hotel1.setAverageRating(4.5);
        hotel1.setMinPrice(BigDecimal.valueOf(5000));

        hotel2 = new HotelDto();
        hotel2.setId(2L);
        hotel2.setName("Отель СПб");
        hotel2.setCity("Санкт-Петербург");
        hotel2.setStarRating(4);
        hotel2.setAddress("Невский проспект, 20");
    }

    @Test
    @DisplayName("getAllHotels — без фильтров возвращает все отели")
    void getAllHotels_NoFilters_ReturnsAllHotels() {
        when(hotelService.getAllHotels()).thenReturn(Arrays.asList(hotel1, hotel2));

        ResponseEntity<List<HotelDto>> response = hotelController.getAllHotels(null, null, null);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(2, response.getBody().size());
        assertEquals("Отель Москва", response.getBody().get(0).getName());
        assertEquals("Отель СПб", response.getBody().get(1).getName());
        verify(hotelService, times(1)).getAllHotels();
    }

    @Test
    @DisplayName("getAllHotels — с фильтром по городу вызывает searchHotels")
    void getAllHotels_WithCityFilter_CallsSearch() {
        when(hotelService.searchHotels("Москва", null, null))
                .thenReturn(List.of(hotel1));

        ResponseEntity<List<HotelDto>> response = hotelController.getAllHotels("Москва", null, null);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(1, response.getBody().size());
        assertEquals("Москва", response.getBody().get(0).getCity());
        verify(hotelService).searchHotels("Москва", null, null);
        verify(hotelService, never()).getAllHotels();
    }

    @Test
    @DisplayName("getAllHotels — с фильтром по звёздам вызывает searchHotels")
    void getAllHotels_WithStarsFilter_CallsSearch() {
        when(hotelService.searchHotels(null, 4, null))
                .thenReturn(Arrays.asList(hotel1, hotel2));

        ResponseEntity<List<HotelDto>> response = hotelController.getAllHotels(null, 4, null);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(2, response.getBody().size());
        verify(hotelService).searchHotels(null, 4, null);
    }

    @Test
    @DisplayName("getAllHotels — с фильтрами города и звёзд")
    void getAllHotels_WithCityAndStarsFilters_CallsSearch() {
        when(hotelService.searchHotels("Москва", 5, null))
                .thenReturn(List.of(hotel1));

        ResponseEntity<List<HotelDto>> response = hotelController.getAllHotels("Москва", 5, null);

        assertEquals(1, response.getBody().size());
        assertEquals(5, response.getBody().get(0).getStarRating());
    }

    @Test
    @DisplayName("getHotelById — возвращает отель по ID")
    void getHotelById_ExistingId_ReturnsHotel() {
        when(hotelService.getHotelById(1L)).thenReturn(hotel1);

        ResponseEntity<HotelDto> response = hotelController.getHotelById(1L);

        assertEquals(200, response.getStatusCode().value());
        assertEquals("Отель Москва", response.getBody().getName());
        assertEquals("Москва", response.getBody().getCity());
    }

    @Test
    @DisplayName("createHotel — создаёт и возвращает новый отель")
    void createHotel_ValidDto_ReturnsCreatedHotel() {
        HotelDto newHotel = new HotelDto();
        newHotel.setName("Новый Отель");
        newHotel.setCity("Казань");
        newHotel.setAddress("ул. Баумана, 5");
        newHotel.setStarRating(3);

        HotelDto saved = new HotelDto();
        saved.setId(10L);
        saved.setName("Новый Отель");
        saved.setCity("Казань");
        saved.setAddress("ул. Баумана, 5");
        saved.setStarRating(3);

        when(hotelService.createHotel(any(HotelDto.class))).thenReturn(saved);

        ResponseEntity<HotelDto> response = hotelController.createHotel(newHotel);

        assertEquals(200, response.getStatusCode().value());
        assertEquals("Новый Отель", response.getBody().getName());
        assertEquals(10L, response.getBody().getId());
        verify(hotelService).createHotel(any(HotelDto.class));
    }

    @Test
    @DisplayName("updateHotel — обновляет существующий отель")
    void updateHotel_ValidDto_ReturnsUpdatedHotel() {
        HotelDto updateDto = new HotelDto();
        updateDto.setName("Обновлённый");
        updateDto.setCity("Москва");
        updateDto.setAddress("ул. Новая, 1");
        updateDto.setStarRating(4);

        HotelDto updated = new HotelDto();
        updated.setId(1L);
        updated.setName("Обновлённый");
        updated.setCity("Москва");
        updated.setStarRating(4);

        when(hotelService.updateHotel(eq(1L), any(HotelDto.class))).thenReturn(updated);

        ResponseEntity<HotelDto> response = hotelController.updateHotel(1L, updateDto);

        assertEquals(200, response.getStatusCode().value());
        assertEquals("Обновлённый", response.getBody().getName());
    }

    @Test
    @DisplayName("deleteHotel — удаляет отель, возвращает 200")
    void deleteHotel_ExistingId_Returns200() {
        doNothing().when(hotelService).deleteHotel(1L);

        ResponseEntity<Void> response = hotelController.deleteHotel(1L);

        assertEquals(200, response.getStatusCode().value());
        verify(hotelService, times(1)).deleteHotel(1L);
    }

    @Test
    @DisplayName("getHotelById — вызывает сервис с правильным ID")
    void getHotelById_CallsServiceWithCorrectId() {
        when(hotelService.getHotelById(42L)).thenReturn(hotel1);

        hotelController.getHotelById(42L);

        verify(hotelService).getHotelById(42L);
    }
}
