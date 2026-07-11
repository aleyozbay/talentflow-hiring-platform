package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ScoreEvaluationResultResponse extends ResponseDTO {

    private Long evaluationId;
    private Long candidateId;
    private Long personnelId;
    private String note;
    private Integer score;
}
