package com.smartict.hr.app.security.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.repository.CandidateRepository;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.common.dto.JwtResponse;
import com.smartict.hr.app.security.dto.LoginRequestDTO;
import com.smartict.hr.app.security.dto.RegisterRequestDTO;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.hr.common.constant.enums.EnumRole;
import com.smartict.service.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final CustomUserDetailsService userDetailsService;
    private final CandidateServiceImpl candidateService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService, CustomUserDetailsService customUserDetailsService, CandidateServiceImpl candidateService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userDetailsService = customUserDetailsService;
        this.candidateService = candidateService;
    }

    //Kullanıcı kaydetme metodu.
    public ResponseEntity<?> register(RegisterRequestDTO request) {
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(this.passwordEncoder.encode(request.getPassword()));

        String rawRole = request.getRole().toUpperCase();
        if (!rawRole.startsWith("ROLE_")) {
            rawRole = "ROLE_" + rawRole;
        }
        user.setRole(EnumRole.valueOf(rawRole));

        this.userRepository.save(user);
        return ResponseEntity.ok("User registered successfully");
    }

    //Kullanıcı giriş metodu, adaylar için eğer kabul edilmediyse kvkk şartlarını kabul etmesi gerektiğine dair 409 hatası döndürür
    public ResponseEntity<?> login(LoginRequestDTO request) {
        User user = (User) userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!this.passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(401).body("Invalid credentials");
        } else if (user.getRole() == EnumRole.ROLE_ADAY) {
            // Sadece adaylar için KVKK kontrolü
            Candidate cand = candidateService.findById(user.getId()); // Candidate veya null
            if (cand != null && (cand.getKvkk() == null || !cand.getKvkk())) {
                return ResponseEntity.status(409).body(
                        Map.of(
                                "error", "CONSENT_REQUIRED",
                                "message", "KVKK onayı olmadan giriş yapılamaz."
                        )
                );
            }
        }


        // KVKK onaylı (veya aday değil) → access + refresh token üret
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String access = this.jwtService.generateToken(userDetails);
        String refresh = this.jwtService.generateRefreshToken(Map.of(), userDetails);


        boolean isFirstLogin = false;
        if(user.getRole() == EnumRole.ROLE_ADAY){
            if (this.passwordEncoder.matches("Sm@rtICT"+candidateService.findById(user.getId()).getFirstName().toLowerCase(), user.getPassword())) {
                isFirstLogin = true;
            }
        }

        return ResponseEntity.ok(
                Map.of(
                        "authStatus", "OK",
                        "token", access,
                        "refreshToken", refresh,
                        "firstLogin", isFirstLogin
                )
        );
    }

    //Refresh Token kullanarak yeni access token oluşturur
    public ResponseEntity<?> refresh(String refreshToken) {
        String username = jwtService.extractUsername(refreshToken);
        UserDetails user = userDetailsService.loadUserByUsername(username);

        if (!jwtService.isTokenValid(refreshToken, user)) {
            return ResponseEntity.status(401).body("Invalid refresh token");
        }
        String newToken = jwtService.generateToken(user); // 12 saatlik yeni access
        return ResponseEntity.ok(new JwtResponse(newToken)); // yalnızca token dönüyoruz
    }


    //Token kullanarak kullanıcının rolünü döndürür
    public String getRole(String token) {
        return jwtService.extractRole(token);
    }

    //Token kullanarak kullanıcının Id'sini döndürür.
    public ResponseEntity<Long> extractIdFromToken() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) auth.getPrincipal();

        Long resultId =  user.getId();

        return ResponseEntity.ok(resultId);
    }

    //Username kullanarak kullanıcının profil bilgilerini döndürür
    public Optional<User> getProfile(String username) {
        Optional<User> user = userRepository.findByUsername(username);
        return user;
    }
}