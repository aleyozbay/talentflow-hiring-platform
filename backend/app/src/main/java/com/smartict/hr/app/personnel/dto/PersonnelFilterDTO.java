package com.smartict.hr.app.personnel.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class PersonnelFilterDTO extends BaseFilterDTO {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
}
