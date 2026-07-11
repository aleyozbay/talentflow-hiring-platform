package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.RequestDTO;
import jakarta.persistence.Column;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EvaluationRequest extends RequestDTO {
    private Long candidateId;
    private String title;
    private String topic;
    private String description;
}
