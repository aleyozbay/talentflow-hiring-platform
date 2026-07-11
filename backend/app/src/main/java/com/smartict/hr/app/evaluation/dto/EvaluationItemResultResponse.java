package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class EvaluationItemResultResponse extends ResponseDTO {

    private Long id;
    private Long meetingId;
    private Long evaluationId;
    private Long evaluationItemId;
    private String evaluationQuestion;
    private Long candidateId;
    private String candidateFirstName;
    private String candidateLastName;
    private String candidateFullName;
    private Long personnelId;
    private String candidateAnswer;
    private Integer result;
    private String note;
    private String expectedAnswer; // "Beklenen Cevap" alanı
    private String evaluationGroupName;
    private Integer maxScore;
    private String evaluationTitle;

}