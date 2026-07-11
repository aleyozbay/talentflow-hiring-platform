package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.RequestDTO;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.Id;

@Getter
@Setter
public class EvaluationItemRequest extends RequestDTO {

    private Long evaluationId;

    @NotNull(message = "evaluationGroupId cannot be null")
    private Long evaluationGroupId;

    @NotNull(message = "title cannot be null")
    @NotBlank(message = "title cannot be blank")
    private String title;

    @NotBlank(message = "evaluationQuestion cannot be blank")
    private String evaluationQuestion; // Added from comment

    private String description;
    private String expectedResult;
    private Integer maxScore;
}