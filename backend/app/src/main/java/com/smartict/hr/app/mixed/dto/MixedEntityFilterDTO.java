package com.smartict.hr.app.mixed.dto;

import lombok.Data;

@Data
public class MixedEntityFilterDTO {
    private String typeName;
    private String name;
    private String description;
    // Gerekirse başka filtre alanları eklenebilir
}

