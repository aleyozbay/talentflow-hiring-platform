package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class EvaluationItemResponse extends ResponseDTO {
    private Long evaluationId;
    private String title;
    private String evaluationQuestion; // Added to match request DTO
    private String description;
    private List<EvaluationGroup> evaluationGroups;
    private String expectedResult;
    private Integer maxScore;
    private String evaluationGroupName;
}