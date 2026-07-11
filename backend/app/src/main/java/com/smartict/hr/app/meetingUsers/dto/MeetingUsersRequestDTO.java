package com.smartict.hr.app.meetingUsers.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;


@Getter
@Setter
public class MeetingUsersRequestDTO extends RequestDTO {
    private Long userId;
    private Long meetingId;
}
