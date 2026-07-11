package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.RequestDTO;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EvaluationItemResultRequest extends RequestDTO {

    /*
    @NotNull(message = "evaluationId cannot be null")
    private Long evaluationId;
     */

    @NotNull(message = "evaluationItemId cannot be null")
    private Long evaluationItemId;

    @NotNull(message = "meetingId cannot be null")
    private Long meetingId;

    @NotBlank(message = "evaluationQuestion cannot be blank")
    private String evaluationQuestion; // Added from comment

    private Long candidateId;
    private Long personnelId;
    private String candidateAnswer; // adayın cevabı
    private Integer result; // puan
    private String note; // notlar

    @NotBlank(message = "expectedAnswer cannot be blank")
    private String expectedAnswer;   // “Beklenen Cevap” alanı
}