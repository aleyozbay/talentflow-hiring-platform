package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class EvaluationItemResultFilterDTO extends BaseFilterDTO {
    private Long evaluationId;
    private String title;
    private String evaluationQuestion;
    private Integer maxScore;
    private Long evaluationGroupId;
    private String evaluationGroupName;
    private String candidateFirstName;
    private String candidateLastName;

    public void setEvaluationTitle(String evaluationTitle) {
        this.title = evaluationTitle;
    }
}

