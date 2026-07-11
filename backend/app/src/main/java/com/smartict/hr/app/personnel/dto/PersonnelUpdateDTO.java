package com.smartict.hr.app.personnel.dto;

import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.common.constant.enums.EnumRole;
import lombok.Getter;
import lombok.Setter;
@Getter
@Setter
public class PersonnelUpdateDTO extends RequestDTO {
    private String firstName;
    private String lastName;
    private String phone;
    private String email;
    private String address;
}
