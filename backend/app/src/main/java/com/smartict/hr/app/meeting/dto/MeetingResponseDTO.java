package com.smartict.hr.app.meeting.dto;

import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class MeetingResponseDTO extends ResponseDTO {
    private Long id;
    private LocalDateTime meetingDate;
    private String meetingUrl;
    private String meetingNote;
    private List<User> personnelList;
}

