package com.hotel.service;

import com.hotel.dto.HotelDto;
import com.hotel.model.Hotel;
import com.hotel.repository.HotelRepository;
import com.hotel.repository.ReviewRepository;
import com.hotel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HotelService {

    private final HotelRepository hotelRepository;
    private final ReviewRepository reviewRepository;
    private final RoomRepository roomRepository;

    public List<HotelDto> getAllHotels() {
        return hotelRepository.findByActiveTrue().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public HotelDto getHotelById(Long id) {
        Hotel hotel = hotelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Отель не найден"));
        return toDto(hotel);
    }

    public List<HotelDto> searchHotels(String city, Integer minStars, String name) {
        return hotelRepository.searchHotels(city, minStars, name).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public HotelDto createHotel(HotelDto dto) {
        Hotel hotel = Hotel.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .city(dto.getCity())
                .address(dto.getAddress())
                .starRating(dto.getStarRating())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .imageUrl(dto.getImageUrl())
                .active(true)
                .build();

        return toDto(hotelRepository.save(hotel));
    }

    public HotelDto updateHotel(Long id, HotelDto dto) {
        Hotel hotel = hotelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Отель не найден"));

        hotel.setName(dto.getName());
        hotel.setDescription(dto.getDescription());
        hotel.setCity(dto.getCity());
        hotel.setAddress(dto.getAddress());
        hotel.setStarRating(dto.getStarRating());
        hotel.setPhone(dto.getPhone());
        hotel.setEmail(dto.getEmail());
        if (dto.getImageUrl() != null) hotel.setImageUrl(dto.getImageUrl());
        if (dto.getActive() != null) hotel.setActive(dto.getActive());

        return toDto(hotelRepository.save(hotel));
    }

    public void deleteHotel(Long id) {
        Hotel hotel = hotelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Отель не найден"));
        hotel.setActive(false);
        hotelRepository.save(hotel);
    }

    public List<HotelDto> getAllHotelsAdmin() {
        return hotelRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    private HotelDto toDto(Hotel hotel) {
        HotelDto dto = new HotelDto();
        dto.setId(hotel.getId());
        dto.setName(hotel.getName());
        dto.setDescription(hotel.getDescription());
        dto.setCity(hotel.getCity());
        dto.setAddress(hotel.getAddress());
        dto.setStarRating(hotel.getStarRating());
        dto.setPhone(hotel.getPhone());
        dto.setEmail(hotel.getEmail());
        dto.setImageUrl(hotel.getImageUrl());
        dto.setActive(hotel.getActive());
        dto.setAverageRating(reviewRepository.findAverageRatingByHotelId(hotel.getId()));
        dto.setMinPrice(roomRepository.findMinPriceByHotelId(hotel.getId()));
        if (hotel.getRooms() != null) {
            dto.setRoomCount(hotel.getRooms().size());
        }
        return dto;
    }
}
