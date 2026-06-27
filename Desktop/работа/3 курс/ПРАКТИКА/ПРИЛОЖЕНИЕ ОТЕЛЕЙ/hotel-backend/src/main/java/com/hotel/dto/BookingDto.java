package com.hotel.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class BookingDto {
    private Long id;

    @NotNull(message = "ID комнаты обязателен")
    private Long roomId;

    private Long userId;
    private String username;
    private String hotelName;
    private String roomNumber;
    private String roomType;

    @NotNull(message = "Дата заезда обязательна")
    private LocalDate checkInDate;

    @NotNull(message = "Дата выезда обязательна")
    private LocalDate checkOutDate;

    private String status;
    private BigDecimal totalPrice;
    private String specialRequests;
    private String createdAt;
}
