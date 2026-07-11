package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.RequestDTO;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ScoreEvaluationResultRequest extends RequestDTO {

    @NotNull(message = "evaluationId cannot be null")
    private Long evaluationId;

    private Long candidateId;
    private Long personnelId;

    private String note;
    private Integer score;
}
