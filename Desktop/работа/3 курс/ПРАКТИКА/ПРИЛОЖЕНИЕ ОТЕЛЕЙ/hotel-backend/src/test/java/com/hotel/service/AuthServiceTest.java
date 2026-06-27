package com.hotel.service;

import com.hotel.dto.AuthResponse;
import com.hotel.dto.LoginRequest;
import com.hotel.dto.RegisterRequest;
import com.hotel.model.User;
import com.hotel.repository.UserRepository;
import com.hotel.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit-тесты для AuthService.
 * Покрывают регистрацию и авторизацию пользователей.
 */
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;
    private LoginRequest loginRequest;
    private User testUser;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest();
        registerRequest.setUsername("newuser");
        registerRequest.setEmail("newuser@test.com");
        registerRequest.setPassword("password123");
        registerRequest.setFirstName("Новый");
        registerRequest.setLastName("Пользователь");
        registerRequest.setPhone("+7-999-111-2233");

        loginRequest = new LoginRequest();
        loginRequest.setUsername("testuser");
        loginRequest.setPassword("password123");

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
    }

    @Test
    @DisplayName("register — успешная регистрация нового пользователя")
    void register_ValidRequest_ReturnsAuthResponse() {
        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("newuser@test.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encoded_password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(2L);
            return user;
        });
        when(jwtTokenProvider.generateToken("newuser")).thenReturn("jwt-token-123");

        AuthResponse result = authService.register(registerRequest);

        assertNotNull(result);
        assertEquals("jwt-token-123", result.getToken());
        assertEquals("newuser", result.getUsername());
        assertEquals("newuser@test.com", result.getEmail());
        assertEquals("CLIENT", result.getRole());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("register — ошибка при занятом имени пользователя")
    void register_DuplicateUsername_ThrowsException() {
        when(userRepository.existsByUsername("newuser")).thenReturn(true);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> authService.register(registerRequest));
        assertEquals("Имя пользователя уже занято", exception.getMessage());
    }

    @Test
    @DisplayName("register — ошибка при занятом email")
    void register_DuplicateEmail_ThrowsException() {
        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("newuser@test.com")).thenReturn(true);

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> authService.register(registerRequest));
        assertEquals("Email уже используется", exception.getMessage());
    }

    @Test
    @DisplayName("login — успешная авторизация")
    void login_ValidCredentials_ReturnsAuthResponse() {
        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(authentication);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(testUser));
        when(jwtTokenProvider.generateToken("testuser")).thenReturn("jwt-token-456");

        AuthResponse result = authService.login(loginRequest);

        assertNotNull(result);
        assertEquals("jwt-token-456", result.getToken());
        assertEquals("testuser", result.getUsername());
        assertEquals("CLIENT", result.getRole());
        assertEquals(1L, result.getUserId());
    }

    @Test
    @DisplayName("login — ошибка при несуществующем пользователе")
    void login_NonExistingUser_ThrowsException() {
        Authentication authentication = mock(Authentication.class);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(authentication);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> authService.login(loginRequest));
    }

    @Test
    @DisplayName("register — хеширует пароль перед сохранением")
    void register_HashesPassword_BeforeSaving() {
        when(userRepository.existsByUsername("newuser")).thenReturn(false);
        when(userRepository.existsByEmail("newuser@test.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("$2a$10$encoded_hash");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User user = invocation.getArgument(0);
            user.setId(2L);
            return user;
        });
        when(jwtTokenProvider.generateToken("newuser")).thenReturn("token");

        authService.register(registerRequest);

        verify(passwordEncoder, times(1)).encode("password123");
        verify(userRepository, times(1)).save(argThat(user ->
                "$2a$10$encoded_hash".equals(user.getPasswordHash())
        ));
    }
}
