package com.hotel.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewDto {
    private Long id;

    @NotNull(message = "ID отеля обязателен")
    private Long hotelId;

    private Long bookingId;
    private Long userId;
    private String username;

    @NotNull(message = "Рейтинг обязателен")
    @Min(value = 1, message = "Минимальный рейтинг — 1")
    @Max(value = 5, message = "Максимальный рейтинг — 5")
    private Integer rating;

    private String comment;
    private String createdAt;
}
