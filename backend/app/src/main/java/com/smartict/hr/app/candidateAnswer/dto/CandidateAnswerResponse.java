package com.smartict.hr.app.candidateAnswer.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CandidateAnswerResponse extends ResponseDTO {

    private Long candidateId;
    private Long examId;
    private Long questionId;
    private Long answerId;
    private Boolean isSelected;
    private String textAnswer;
}
