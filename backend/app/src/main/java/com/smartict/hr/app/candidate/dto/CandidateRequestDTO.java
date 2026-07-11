package com.smartict.hr.app.candidate.dto;

import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.common.constant.enums.EnumRole;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CandidateRequestDTO extends RequestDTO {
    private String username;
    private String password;
    private EnumRole role;
    private Long candidateId;
    private String firstName;
    private String lastName;
    private String address;
    private String phone;
    private String email;
    private Long applicationId;
}

