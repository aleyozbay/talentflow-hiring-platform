package com.smartict.hr.app.candidate.dto;

import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CandidateUpdateDTO extends RequestDTO {
    private String cvUrl;
    private String firstName;
    private String lastName;
    private String address;
    private Boolean kvkk;
    private String password;
    private String email;
    private String phone;
}
