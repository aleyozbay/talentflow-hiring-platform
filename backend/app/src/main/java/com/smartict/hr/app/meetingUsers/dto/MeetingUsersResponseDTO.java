package com.smartict.hr.app.meetingUsers.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import com.smartict.hr.common.constant.enums.EnumRole;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;


@Getter
@Setter
public class MeetingUsersResponseDTO extends ResponseDTO {
    private Long userId;
    private Long meetingId;
    private List<MeetingPersonnelResponseDTO> personnel;
    private LocalDateTime meetingDate;
    private String meetingUrl;
    private String meetingNote;
    private String userName;
    private EnumRole role;





}
