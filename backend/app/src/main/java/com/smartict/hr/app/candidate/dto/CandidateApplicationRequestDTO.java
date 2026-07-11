package com.smartict.hr.app.candidate.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class CandidateApplicationRequestDTO extends RequestDTO {
    private String firstName;
    private String lastName;
    private String phone;
    private String address;
    private String email;
    private Long applicationType;
    private String applicationTitle;
    private Long applicationId;
}
