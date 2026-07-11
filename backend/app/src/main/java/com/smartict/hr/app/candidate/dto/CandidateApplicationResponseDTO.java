package com.smartict.hr.app.candidate.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CandidateApplicationResponseDTO extends ResponseDTO {
    private String firstName;
    private String lastName;
    private String phone;
    private String address;
    private String email;
    private String applicationTitle;
    private Long applicationType;
    private String cvUrl;
    private Boolean kvkk;
}
