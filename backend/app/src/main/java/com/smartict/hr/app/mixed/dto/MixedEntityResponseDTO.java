package com.smartict.hr.app.mixed.dto;

import lombok.Data;

@Data
public class MixedEntityResponseDTO {
    private Long id;
    private String type; // Frontend görünen isim (Türkçe)
    private String typeName; // Gerçek tip enum stringi (APPLICATION_TYPE vb.)
    private String name;
    private String description;
    // İsteğe bağlı: Diğer temel alanlar
}

