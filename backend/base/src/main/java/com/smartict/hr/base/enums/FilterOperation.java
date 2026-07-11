package com.smartict.hr.base.enums;

/**
 * Filtreleme operasyonları için kullanılacak enum
 */
public enum FilterOperation {
    // String operasyonları
    EQUALS,              // Tam eşleşme
    NOT_EQUALS,          // Eşit değil
    CONTAINS,            // İçerir (case-insensitive)
    STARTS_WITH,         // İle başlar
    ENDS_WITH,           // İle biter
    
    // Sayısal ve tarih operasyonları
    GREATER_THAN,        // Büyüktür
    GREATER_THAN_OR_EQUAL, // Büyük eşit
    LESS_THAN,           // Küçüktür
    LESS_THAN_OR_EQUAL,  // Küçük eşit
    BETWEEN,             // Arasında
    
    // Liste operasyonları
    IN,                  // Liste içinde
    NOT_IN,              // Liste dışında
    
    // Null kontrolü
    IS_NULL,             // Null
    IS_NOT_NULL          // Null değil
}
