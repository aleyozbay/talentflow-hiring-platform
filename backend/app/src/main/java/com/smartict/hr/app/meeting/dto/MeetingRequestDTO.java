package com.smartict.hr.app.meeting.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class MeetingRequestDTO extends RequestDTO {
    private String meetingNote;
    private LocalDateTime meetingDate;
    private Long userId;
    private List<Long> personnelIdList;
}
