package com.smartict.hr.app.application.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApplicationTypeResponseDTO extends ResponseDTO {
    private Long id;
    private String typeName;
}
