package com.smartict.hr.app.personnel.dto;


import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.common.constant.enums.EnumRole;
import lombok.Getter;
import lombok.Setter;

/**
 *
 */
@Getter
@Setter
public class PersonnelRequestDTO extends RequestDTO {
    //Extends from User Object.
    private String username;
    private String password;
    public String firstName;
    public String lastName;
    public String phone;
    public String email;
    public String address;
    public EnumRole role;
}
