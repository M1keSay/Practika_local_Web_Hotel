package com.hotel.service;

import com.hotel.dto.RoomDto;
import com.hotel.model.Hotel;
import com.hotel.model.Room;
import com.hotel.repository.HotelRepository;
import com.hotel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final HotelRepository hotelRepository;

    public List<RoomDto> getRoomsByHotel(Long hotelId) {
        return roomRepository.findByHotelId(hotelId).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public List<RoomDto> getAvailableRooms(Long hotelId, LocalDate checkIn, LocalDate checkOut) {
        return roomRepository.findAvailableRooms(hotelId, checkIn, checkOut).stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    public RoomDto getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Номер не найден"));
        return toDto(room);
    }

    public RoomDto createRoom(RoomDto dto) {
        Hotel hotel = hotelRepository.findById(dto.getHotelId())
                .orElseThrow(() -> new RuntimeException("Отель не найден"));

        Room room = Room.builder()
                .hotel(hotel)
                .roomNumber(dto.getRoomNumber())
                .roomType(Room.RoomType.valueOf(dto.getRoomType()))
                .capacity(dto.getCapacity())
                .pricePerNight(dto.getPricePerNight())
                .description(dto.getDescription())
                .imageUrl(dto.getImageUrl())
                .available(true)
                .build();

        return toDto(roomRepository.save(room));
    }

    public RoomDto updateRoom(Long id, RoomDto dto) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Номер не найден"));

        room.setRoomNumber(dto.getRoomNumber());
        room.setRoomType(Room.RoomType.valueOf(dto.getRoomType()));
        room.setCapacity(dto.getCapacity());
        room.setPricePerNight(dto.getPricePerNight());
        room.setDescription(dto.getDescription());
        if (dto.getImageUrl() != null) room.setImageUrl(dto.getImageUrl());
        if (dto.getAvailable() != null) room.setAvailable(dto.getAvailable());

        return toDto(roomRepository.save(room));
    }

    public void deleteRoom(Long id) {
        roomRepository.deleteById(id);
    }

    private RoomDto toDto(Room room) {
        RoomDto dto = new RoomDto();
        dto.setId(room.getId());
        dto.setHotelId(room.getHotel().getId());
        dto.setHotelName(room.getHotel().getName());
        dto.setRoomNumber(room.getRoomNumber());
        dto.setRoomType(room.getRoomType().name());
        dto.setCapacity(room.getCapacity());
        dto.setPricePerNight(room.getPricePerNight());
        dto.setDescription(room.getDescription());
        dto.setImageUrl(room.getImageUrl());
        dto.setAvailable(room.getAvailable());
        return dto;
    }
}
