package com.smartict.hr.app.personnel.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ResetPersonnelPasswordResponseDTO {

    private boolean success;
    private String message;
    private LocalDateTime timestamp;

    public static ResetPersonnelPasswordResponseDTO success(String message) {
        return new ResetPersonnelPasswordResponseDTO(
                true,
                message,
                LocalDateTime.now()
        );
    }

    public static ResetPersonnelPasswordResponseDTO error(String message) {
        return new ResetPersonnelPasswordResponseDTO(
                false,
                message,
                LocalDateTime.now()
        );
    }
}
