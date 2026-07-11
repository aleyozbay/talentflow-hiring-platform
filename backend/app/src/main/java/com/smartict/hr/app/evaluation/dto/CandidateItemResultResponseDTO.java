package com.smartict.hr.app.evaluation.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CandidateItemResultResponseDTO extends RequestDTO {
    private Long id;
    private Long evaluationItemId;
    private Long candidateId;
    private Long meetingId;
    String candidateName;
    String evaluationTitle;
    String question;
    String answer;
    long maxScore;
    long score;
    String note;
    String evaluationGroup;
    Long personnelId;
}
