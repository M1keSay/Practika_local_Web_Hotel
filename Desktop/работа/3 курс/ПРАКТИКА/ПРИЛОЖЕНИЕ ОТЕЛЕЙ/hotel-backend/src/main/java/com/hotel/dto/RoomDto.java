package com.hotel.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class RoomDto {
    private Long id;
    private Long hotelId;
    private String hotelName;

    @NotBlank(message = "Номер комнаты обязателен")
    private String roomNumber;

    @NotNull(message = "Тип комнаты обязателен")
    private String roomType;

    @NotNull(message = "Вместимость обязательна")
    @Min(value = 1, message = "Минимальная вместимость — 1 человек")
    private Integer capacity;

    @NotNull(message = "Цена обязательна")
    @DecimalMin(value = "0.01", message = "Цена должна быть больше 0")
    private BigDecimal pricePerNight;

    private String description;
    private String imageUrl;
    private Boolean available;
}
