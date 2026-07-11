package com.smartict.hr.app.candidate.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChangePasswordResponseDTO {

    private boolean success;
    private String message;
    private LocalDateTime timestamp;

    // Convenience constructor for success response
    public static ChangePasswordResponseDTO success(String message) {
        return new ChangePasswordResponseDTO(true, message, LocalDateTime.now());
    }

    // Convenience constructor for error response
    public static ChangePasswordResponseDTO error(String message) {
        return new ChangePasswordResponseDTO(false, message, LocalDateTime.now());
    }
}