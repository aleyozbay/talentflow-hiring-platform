package com.smartict.hr.app.question.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LabelRequestDTO extends RequestDTO {
    private String name;
}