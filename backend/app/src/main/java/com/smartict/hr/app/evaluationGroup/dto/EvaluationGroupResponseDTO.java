package com.smartict.hr.app.evaluationGroup.dto;

import com.smartict.hr.app.evaluation.dto.EvaluationResponse;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationGroupResponseDTO extends ResponseDTO {
    private String name;

    private List<EvaluationResponse> evaluationitems;
}