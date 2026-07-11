package com.smartict.hr.app.application.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApplicationAddCandidateRequestDTO {
    private Long applicationId;
    private Long candidateId;
}
