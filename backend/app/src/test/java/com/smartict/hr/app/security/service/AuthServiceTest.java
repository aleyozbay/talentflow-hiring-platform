package com.smartict.hr.app.security.service;

import static org.junit.jupiter.api.Assertions.*;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.security.dto.LoginRequestDTO;
import com.smartict.hr.app.security.dto.RegisterRequestDTO;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.hr.common.dto.JwtResponse;
import com.smartict.hr.common.constant.enums.EnumRole;
import com.smartict.service.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JwtService jwtService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private CustomUserDetailsService userDetailsService;

    @Mock
    private CandidateServiceImpl candidateService;

    @InjectMocks
    private AuthService authService;

    @Test
    void testRegisterSuccess() {
        RegisterRequestDTO request = new RegisterRequestDTO();
        request.setUsername("testuser");
        request.setPassword("password");
        request.setRole("ADAY");

        when(passwordEncoder.encode("password")).thenReturn("encodedPassword");

        ResponseEntity<?> response = authService.register(request);

        assertEquals(200, response.getStatusCodeValue());
        assertEquals("User registered successfully", response.getBody());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertEquals("testuser", savedUser.getUsername());
        assertEquals("encodedPassword", savedUser.getPassword());
        assertEquals(EnumRole.ROLE_ADAY, savedUser.getRole());
    }

    @Test
    void testLoginWithInvalidCredentials() {
        LoginRequestDTO request = new LoginRequestDTO();
        request.setUsername("user1");
        request.setPassword("wrongPassword");

        User user = new User();
        user.setUsername("user1");
        user.setPassword("encodedPassword");
        user.setRole(EnumRole.ROLE_ADAY);

        when(userRepository.findByUsername("user1")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrongPassword", "encodedPassword")).thenReturn(false);

        ResponseEntity<?> response = authService.login(request);

        assertEquals(401, response.getStatusCodeValue());
        assertEquals("Invalid credentials", response.getBody());
    }

    @Test
    void testLoginCandidateWithoutKvkk() {
        LoginRequestDTO request = new LoginRequestDTO();
        request.setUsername("candidate1");
        request.setPassword("password");

        User user = new User();
        user.setId(1L);
        user.setUsername("candidate1");
        user.setPassword("encodedPassword");
        user.setRole(EnumRole.ROLE_ADAY);

        Candidate candidate = new Candidate();
        candidate.setId(1L);
        candidate.setKvkk(false);

        when(userRepository.findByUsername("candidate1")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password", "encodedPassword")).thenReturn(true);
        when(candidateService.findById(1L)).thenReturn(candidate);

        ResponseEntity<?> response = authService.login(request);

        assertEquals(409, response.getStatusCodeValue());
        Map<?, ?> body = (Map<?, ?>) response.getBody();
        assertEquals("CONSENT_REQUIRED", body.get("error"));
    }

    @Test
    void testRefreshValidToken() {
        String refreshToken = "refreshToken";
        String username = "user1";
        UserDetails userDetails = mock(UserDetails.class);

        when(jwtService.extractUsername(refreshToken)).thenReturn(username);
        when(userDetailsService.loadUserByUsername(username)).thenReturn(userDetails);
        when(jwtService.isTokenValid(refreshToken, userDetails)).thenReturn(true);
        when(jwtService.generateToken(userDetails)).thenReturn("newAccessToken");

        ResponseEntity<?> response = authService.refresh(refreshToken);

        assertEquals(200, response.getStatusCodeValue());
        assertEquals("newAccessToken", ((JwtResponse) response.getBody()).getToken());
    }

    @Test
    void testRefreshInvalidToken() {
        String refreshToken = "invalidToken";
        String username = "user1";
        UserDetails userDetails = mock(UserDetails.class);

        when(jwtService.extractUsername(refreshToken)).thenReturn(username);
        when(userDetailsService.loadUserByUsername(username)).thenReturn(userDetails);
        when(jwtService.isTokenValid(refreshToken, userDetails)).thenReturn(false);

        ResponseEntity<?> response = authService.refresh(refreshToken);

        assertEquals(401, response.getStatusCodeValue());
        assertEquals("Invalid refresh token", response.getBody());
    }
}