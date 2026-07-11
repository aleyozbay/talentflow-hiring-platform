package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class EvaluationFilterDTO extends BaseFilterDTO {
    private Long evaluationGroupName; // ID or name?
    private String title;
    private Integer maxScore;
}
