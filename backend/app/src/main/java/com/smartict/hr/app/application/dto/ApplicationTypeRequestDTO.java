package com.smartict.hr.app.application.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class ApplicationTypeRequestDTO extends RequestDTO {
    private String typeName;
}
