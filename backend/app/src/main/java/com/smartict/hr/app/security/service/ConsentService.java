package com.smartict.hr.app.security.service;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class ConsentService {

    private final CandidateServiceImpl candidateService;   // Repo değil: servis
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    //Username, Password, KvkkAccepted bilgilerini alarak kullanıcının kvkk değişkenini true olarak değiştirir
    public ResponseEntity<?> acceptKvkkWithPassword(String username, String rawPassword, HttpServletRequest httpReq) {
        if (username == null || username.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("error","INVALID_REQUEST","message","username ve password zorunludur")
            );
        }

        // 1) Kullanıcıyı bul
        User user = (User) userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2) Şifre doğrulaması (AuthService.login ile bire bir)
        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            return ResponseEntity.status(401).body(
                    Map.of("error","INVALID_CREDENTIALS","message","Kullanıcı adı veya şifre hatalı")
            );
        }

        // 3) Sadece adaylar için KVKK işaretle (idempotent)
        if (user.getRole() != com.smartict.hr.common.constant.enums.EnumRole.ROLE_ADAY) {
            return ResponseEntity.badRequest().body(
                    Map.of("error","NOT_CANDIDATE","message","KVKK onayı yalnızca aday kullanıcılar için geçerlidir")
            );
        }

        Candidate cand = candidateService.findById(user.getId()); // Candidate veya null
        if (cand == null) {
            return ResponseEntity.badRequest().body(
                    Map.of("error","NOT_FOUND","message","Aday kaydı bulunamadı")
            );
        }

        if (cand.getKvkk() == null || !cand.getKvkk()) {
            cand.setKvkk(Boolean.TRUE);
            candidateService.save(cand);
        }

        // 4) Tokenlar
        String access = jwtService.generateToken(cand);
        String refresh = jwtService.generateRefreshToken(Map.of(), cand);

        // 5) Yanıt
        return ResponseEntity.ok(Map.of(
                "authStatus","OK",
                "token", access,
                "refreshToken", refresh
        ));
    }
}
