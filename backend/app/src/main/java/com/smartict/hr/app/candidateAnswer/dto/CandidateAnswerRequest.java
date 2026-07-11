package com.smartict.hr.app.candidateAnswer.dto;

import com.smartict.hr.base.dto.RequestDTO;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CandidateAnswerRequest extends RequestDTO {

    @NotNull(message = "candidateId cannot be null")
    private Long candidateId;

    @NotNull(message = "examId cannot be null")
    private Long examId;

    @NotNull(message = "questionId cannot be null")
    private Long questionId;

    private Long answerId;

    private Boolean isSelected;
    private String  textAnswer;     // klasik soruda metin cevabı
}
