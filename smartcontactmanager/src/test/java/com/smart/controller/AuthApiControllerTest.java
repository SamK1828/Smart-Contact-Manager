package com.smart.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import com.smart.dao.UserRepository;
import com.smart.models.RegistrationRequest;
import com.smart.models.User;

@ExtendWith(MockitoExtension.class)
class AuthApiControllerTest {
    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthApiController controller;

    @Test
    void concurrentDuplicateRegistrationReturnsConflict() {
        String email = "taylor@example.com";
        when(userRepository.existsByEmailIgnoreCase(email)).thenReturn(false, true);
        when(passwordEncoder.encode("correct-horse-10")).thenReturn("encoded-password");
        doThrow(new DataIntegrityViolationException("duplicate email"))
                .when(userRepository).saveAndFlush(any(User.class));

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> controller.register(new RegistrationRequest(
                        "Taylor Example",
                        email,
                        "correct-horse-10",
                        "Test account",
                        true)));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(userRepository, times(2)).existsByEmailIgnoreCase(email);
    }
}
