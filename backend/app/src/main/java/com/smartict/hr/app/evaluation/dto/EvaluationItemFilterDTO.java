package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class EvaluationItemFilterDTO extends BaseFilterDTO {
    private Long evaluationId;
    private String title;
    private String evaluationQuestion;
    private Integer maxScore;
    private Long evaluationGroupId;
    private String evaluationGroupName;
    // Gerekirse başka filtre alanları eklenebilir
}
