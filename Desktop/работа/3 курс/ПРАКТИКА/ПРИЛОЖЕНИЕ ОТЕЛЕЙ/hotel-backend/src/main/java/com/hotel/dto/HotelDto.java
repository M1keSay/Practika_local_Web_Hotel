package com.hotel.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class HotelDto {
    private Long id;

    @NotBlank(message = "Название отеля обязательно")
    private String name;

    private String description;

    @NotBlank(message = "Город обязателен")
    private String city;

    @NotBlank(message = "Адрес обязателен")
    private String address;

    @NotNull(message = "Рейтинг обязателен")
    @Min(value = 1, message = "Минимальный рейтинг — 1 звезда")
    @Max(value = 5, message = "Максимальный рейтинг — 5 звёзд")
    private Integer starRating;

    private String phone;
    private String email;
    private String imageUrl;
    private Boolean active;
    private Double averageRating;
    private Integer roomCount;
    private java.math.BigDecimal minPrice;
}
