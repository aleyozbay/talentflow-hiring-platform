package com.smartict.hr.app.personnel.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import com.smartict.hr.common.constant.enums.EnumRole;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PersonnelResponseDTO extends ResponseDTO {
    private String username;
    public String firstName;
    public String lastName;
    public String phone;
    public String address;
    public String email;
    public EnumRole role;
}
