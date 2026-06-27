package com.hotel.config;

import com.hotel.model.*;
import com.hotel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Инициализация тестовых данных при первом запуске.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final HotelRepository hotelRepository;
    private final RoomRepository roomRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Создаём админа если нет
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@hotel.com")
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .firstName("Администратор")
                    .lastName("Системы")
                    .role(User.Role.ADMIN)
                    .build();
            userRepository.save(admin);
        }

        // Создаём тестового пользователя
        if (!userRepository.existsByUsername("user")) {
            User user = User.builder()
                    .username("user")
                    .email("user@hotel.com")
                    .passwordHash(passwordEncoder.encode("user123"))
                    .firstName("Иван")
                    .lastName("Петров")
                    .phone("+7 999 123 45 67")
                    .role(User.Role.CLIENT)
                    .build();
            userRepository.save(user);
        }

        // Создаём тестовые отели
        if (hotelRepository.count() == 0) {
            Hotel hotel1 = Hotel.builder()
                    .name("Гранд Отель Москва")
                    .description("Роскошный 5-звёздочный отель в самом сердце столицы. Панорамные виды на Кремль, ресторан высокой кухни и спа-центр мирового уровня.")
                    .city("Москва")
                    .address("ул. Тверская, д. 15")
                    .starRating(5)
                    .phone("+7 495 111 22 33")
                    .email("info@grandmoscow.ru")
                    .imageUrl("https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800")
                    .active(true)
                    .build();
            hotel1 = hotelRepository.save(hotel1);

            roomRepository.save(Room.builder().hotel(hotel1).roomNumber("101").roomType(Room.RoomType.STANDARD).capacity(2).pricePerNight(new BigDecimal("5000")).description("Уютный стандартный номер с видом на город").imageUrl("https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel1).roomNumber("201").roomType(Room.RoomType.SUPERIOR).capacity(2).pricePerNight(new BigDecimal("8000")).description("Просторный номер Супериор с балконом").imageUrl("https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel1).roomNumber("301").roomType(Room.RoomType.DELUXE).capacity(3).pricePerNight(new BigDecimal("12000")).description("Люкс номер с гостиной и панорамным видом").imageUrl("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel1).roomNumber("401").roomType(Room.RoomType.SUITE).capacity(4).pricePerNight(new BigDecimal("25000")).description("Президентский сьют с джакузи и террасой").imageUrl("https://images.unsplash.com/photo-1590490360182-c33d955e5a1b?w=800").available(true).build());

            Hotel hotel2 = Hotel.builder()
                    .name("Балтийская Ривьера")
                    .description("Элегантный отель на берегу Финского залива. Идеальное место для отдыха и бизнес-мероприятий.")
                    .city("Санкт-Петербург")
                    .address("Невский пр-кт, д. 88")
                    .starRating(4)
                    .phone("+7 812 333 44 55")
                    .email("info@baltic-riviera.ru")
                    .imageUrl("https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800")
                    .active(true)
                    .build();
            hotel2 = hotelRepository.save(hotel2);

            roomRepository.save(Room.builder().hotel(hotel2).roomNumber("101").roomType(Room.RoomType.STANDARD).capacity(2).pricePerNight(new BigDecimal("3500")).description("Стандартный номер с видом на Неву").imageUrl("https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel2).roomNumber("202").roomType(Room.RoomType.SUPERIOR).capacity(2).pricePerNight(new BigDecimal("5500")).description("Номер Супериор с дизайнерским интерьером").imageUrl("https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel2).roomNumber("303").roomType(Room.RoomType.DELUXE).capacity(3).pricePerNight(new BigDecimal("9000")).description("Делюкс номер с мини-кухней").imageUrl("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800").available(true).build());

            Hotel hotel3 = Hotel.builder()
                    .name("Солнечный Берег")
                    .description("Курортный отель у моря с бассейном и собственным пляжем. Всё включено для незабываемого отдыха.")
                    .city("Сочи")
                    .address("ул. Приморская, д. 42")
                    .starRating(4)
                    .phone("+7 862 777 88 99")
                    .email("info@sunny-beach.ru")
                    .imageUrl("https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800")
                    .active(true)
                    .build();
            hotel3 = hotelRepository.save(hotel3);

            roomRepository.save(Room.builder().hotel(hotel3).roomNumber("101").roomType(Room.RoomType.STANDARD).capacity(2).pricePerNight(new BigDecimal("4000")).description("Стандартный номер с видом на море").imageUrl("https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel3).roomNumber("201").roomType(Room.RoomType.DELUXE).capacity(3).pricePerNight(new BigDecimal("7500")).description("Делюкс номер с террасой и видом на бассейн").imageUrl("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel3).roomNumber("301").roomType(Room.RoomType.SUITE).capacity(4).pricePerNight(new BigDecimal("15000")).description("Люкс сьют с панорамным видом на Чёрное море").imageUrl("https://images.unsplash.com/photo-1590490360182-c33d955e5a1b?w=800").available(true).build());

            Hotel hotel4 = Hotel.builder()
                    .name("Казанский Палас")
                    .description("Исторический отель в центре Казани рядом с Кремлём. Сочетание восточного гостеприимства и европейского комфорта.")
                    .city("Казань")
                    .address("ул. Баумана, д. 25")
                    .starRating(3)
                    .phone("+7 843 555 66 77")
                    .email("info@kazan-palace.ru")
                    .imageUrl("https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800")
                    .active(true)
                    .build();
            hotel4 = hotelRepository.save(hotel4);

            roomRepository.save(Room.builder().hotel(hotel4).roomNumber("101").roomType(Room.RoomType.STANDARD).capacity(2).pricePerNight(new BigDecimal("2500")).description("Уютный номер в классическом стиле").imageUrl("https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel4).roomNumber("102").roomType(Room.RoomType.STANDARD).capacity(1).pricePerNight(new BigDecimal("2000")).description("Одноместный стандартный номер").imageUrl("https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800").available(true).build());
            roomRepository.save(Room.builder().hotel(hotel4).roomNumber("201").roomType(Room.RoomType.SUPERIOR).capacity(2).pricePerNight(new BigDecimal("4000")).description("Номер Супериор с видом на Кремль").imageUrl("https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800").available(true).build());
        }
    }
}
