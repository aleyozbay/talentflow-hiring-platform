package com.smartict.hr.app.security.controller;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.repository.CandidateRepository;
import com.smartict.hr.app.security.dto.LoginRequestDTO;
import com.smartict.hr.app.security.dto.RefreshRequestDTO;
import com.smartict.hr.app.security.dto.RegisterRequestDTO;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.service.AuthService;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

import static com.smartict.hr.common.permission.PermissionExpressions.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    CandidateRepository candidateRepository;

    public AuthController(AuthService authService, CandidateRepository candidateRepository) {
        this.authService = authService;
        this.candidateRepository = candidateRepository;
    }

    //Kullanıcı kaydetme metodu
    //@PreAuthorize(HAS_ROLE_ADMIN)
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequestDTO request) {
        return authService.register(request);
    }

    //Kullanıcı giriş metodu
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDTO request) {return authService.login(request);}

    //Refresh token kullanarak kullanıcıya yeni token'ı döndüren metod
    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@RequestBody RefreshRequestDTO req) {
        return authService.refresh(req.getRefreshToken());
    }

    //Sadece admin'in erişebildiği test metodu
    @GetMapping("/adminOnly")
    @PreAuthorize(HAS_ROLE_ADMIN)
    public ResponseEntity<String> adminOnly() {
        return ResponseEntity.ok("Accessible by ADMIN only!");
    }

    //Sadece adayın erişebildiği test metodu
    @GetMapping("/candidateOnly")
    @PreAuthorize(HAS_ROLE_ADAY)
    public ResponseEntity<String> candidateOnly() {
        return ResponseEntity.ok("Accessible by ADAY only!");
    }

    //Sadece teknik sorumlunun erişebildiği test metodu
    @GetMapping("/techLeadOnly")
    @PreAuthorize(HAS_ROLE_TEKNIK_SORUMLU)
    public ResponseEntity<String> techLeadOnly() {
        return ResponseEntity.ok("Accessible by TEKNIK_SORUMLU only!");
    }

    //authHeader kullanarak erişen kullanıcının rolünü döndüren metod
    @GetMapping("/getRole")
    public ResponseEntity<String> getRole(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7);
        String role = authService.getRole(token);
        return ResponseEntity.ok(role);
    }

    /* Frontend yapısının structure'ına göre bu fonksiyonun eğer kişi aday ise
    * aday id, personel ise userId döndürmesi gerekiyor. Fonksiyon login yapmış kişinin tokenini
    * decode ederek rolüne göre bir id döndürüyor.
    * */
    @PostMapping("/extractId")
    public ResponseEntity<Long> extractIdFromToken() {
        return authService.extractIdFromToken();
    }

    //Username'i gönderilen adayın user bilgilerini döndürür
    @GetMapping("/getprofile/{username}")
    public Optional<User> getProfile(@PathVariable String username) {
        return authService.getProfile(username);
    }

}


