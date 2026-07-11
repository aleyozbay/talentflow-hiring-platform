package com.smartict.hr.base.dto;

import com.smartict.hr.base.enums.FilterOperation;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Tek bir filtreleme kriteri
 * @param <T> Değer tipi (String, Long, LocalDate, vb.)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FilterCriteria<T> {
    
    /**
     * Filtrelenecek alan adı (entity field name)
     */
    private String field;
    
    /**
     * Filtreleme operasyonu
     */
    private FilterOperation operation;
    
    /**
     * Filtreleme değeri
     */
    private T value;
    
    /**
     * BETWEEN operasyonu için ikinci değer
     */
    private T valueTo;
    
    public FilterCriteria(String field, FilterOperation operation, T value) {
        this.field = field;
        this.operation = operation;
        this.value = value;
    }
}
