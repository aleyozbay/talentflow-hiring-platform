package com.smartict.hr.app.application.dto;

import com.smartict.hr.app.application.constant.ApplicationStatusEnum;
import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;
import java.util.List;

@Getter
@Setter
public class ApplicationResponseDTO extends ResponseDTO {
    private String applicationTitle;
    private Date applicationDate;
    private String applicationType;
    private ApplicationStatusEnum applicationStatus;
    private String applicationDetails;
    private List<CandidateResponseDTO> candidates;
}
