package com.smartict.hr.app.question.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class QuestionFilterDTO extends BaseFilterDTO {
    private Long questionGroup;
    private Long label;
    private String questionType;
    private String questionText;
    private String difficulty;
    private Integer questionPoint;
}
