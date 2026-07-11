package com.smartict.hr.base.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Genel filtreleme için kullanılacak base filter DTO
 * Her entity için özel filter DTO'ları bu sınıftan türetilmeli
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BaseFilterDTO {
    
    // ID filtreleme
    private Long id;
    private List<Long> ids;
    
    // Tarih filtreleme - ISO format: yyyy-MM-ddTHH:mm:ss veya yyyy-MM-dd
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdAtFrom;
    
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime createdAtTo;
    
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime updatedAtFrom;
    
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
    private LocalDateTime updatedAtTo;
    
    // Soft delete filtreleme (varsayılan olarak silinmeyenler gelir)
    private Boolean includeDeleted = false;
}
