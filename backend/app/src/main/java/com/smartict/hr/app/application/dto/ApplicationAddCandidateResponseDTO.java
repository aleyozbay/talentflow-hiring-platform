package com.smartict.hr.app.application.dto;

import com.smartict.hr.app.application.constant.ApplicationStatusEnum;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
public class ApplicationAddCandidateResponseDTO {
    private String applicationTitle;
    private Date applicationDate;
    private String applicationType;
    private ApplicationStatusEnum applicationStatus;
    private Long candidateId;
}
