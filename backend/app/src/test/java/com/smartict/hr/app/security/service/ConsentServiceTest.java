package com.smartict.hr.app.security.service;

import static org.junit.jupiter.api.Assertions.*;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ConsentServiceTest {

    @Mock
    private CandidateServiceImpl candidateService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private HttpServletRequest httpRequest;

    @InjectMocks
    private ConsentService consentService;

    private User candidateUser;
    private Candidate candidate;

    @BeforeEach
    void setUp() {
        candidateUser = new User();
        candidateUser.setId(1L);
        candidateUser.setUsername("testuser");
        candidateUser.setPassword("encodedPassword");
        candidateUser.setRole(com.smartict.hr.common.constant.enums.EnumRole.ROLE_ADAY);

        candidate = new Candidate();
        candidate.setId(1L);
        candidate.setKvkk(false);
    }

    @Test
    void testAcceptKvkkWithPassword_Success() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(candidateUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true);
        when(candidateService.findById(1L)).thenReturn(candidate);
        when(jwtService.generateToken(candidate)).thenReturn("accessToken");
        when(jwtService.generateRefreshToken(anyMap(), eq(candidate))).thenReturn("refreshToken");

        ResponseEntity<?> response = consentService.acceptKvkkWithPassword("testuser", "rawPassword", httpRequest);

        assertTrue(candidate.getKvkk());
        assertEquals(200, response.getStatusCodeValue());

        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("OK", body.get("authStatus"));
        assertEquals("accessToken", body.get("token"));
        assertEquals("refreshToken", body.get("refreshToken"));

        verify(candidateService, times(1)).save(candidate);
    }

    @Test
    void testAcceptKvkkWithPassword_InvalidUsernameOrPassword() {
        ResponseEntity<?> response = consentService.acceptKvkkWithPassword("", "", httpRequest);
        assertEquals(400, response.getStatusCodeValue());
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("INVALID_REQUEST", body.get("error"));
    }

    @Test
    void testAcceptKvkkWithPassword_WrongPassword() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(candidateUser));
        when(passwordEncoder.matches("wrongPassword", "encodedPassword")).thenReturn(false);

        ResponseEntity<?> response = consentService.acceptKvkkWithPassword("testuser", "wrongPassword", httpRequest);

        assertEquals(401, response.getStatusCodeValue());
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("INVALID_CREDENTIALS", body.get("error"));
    }

    @Test
    void testAcceptKvkkWithPassword_NotCandidateRole() {
        candidateUser.setRole(com.smartict.hr.common.constant.enums.EnumRole.ROLE_ADMIN);
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(candidateUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true); // << Add this

        ResponseEntity<?> response = consentService.acceptKvkkWithPassword("testuser", "rawPassword", httpRequest);

        assertEquals(400, response.getStatusCodeValue());
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("NOT_CANDIDATE", body.get("error"));
    }


    @Test
    void testAcceptKvkkWithPassword_CandidateNotFound() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(candidateUser));
        when(passwordEncoder.matches("rawPassword", "encodedPassword")).thenReturn(true);
        when(candidateService.findById(1L)).thenReturn(null);

        ResponseEntity<?> response = consentService.acceptKvkkWithPassword("testuser", "rawPassword", httpRequest);

        assertEquals(400, response.getStatusCodeValue());
        Map<String, Object> body = (Map<String, Object>) response.getBody();
        assertEquals("NOT_FOUND", body.get("error"));
    }
}