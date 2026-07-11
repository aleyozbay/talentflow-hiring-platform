package com.smartict.hr.app.application.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
public class ApplicationFilterDTO extends BaseFilterDTO {
    private Long applicationType;
    private String applicationTitle;
    private String applicationStatus;
    private LocalDate applicationDate;
}
