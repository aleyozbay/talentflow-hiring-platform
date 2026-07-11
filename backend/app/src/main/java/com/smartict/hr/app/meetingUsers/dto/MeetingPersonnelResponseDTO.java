package com.smartict.hr.app.meetingUsers.dto;

import com.smartict.hr.common.constant.enums.EnumRole;

import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class MeetingPersonnelResponseDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private EnumRole role;
    private String username;
}
