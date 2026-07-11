package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class EvaluationResponse extends ResponseDTO {
    private Long candidateId;
    private String title;
    private String topic;
    private String description;
}
