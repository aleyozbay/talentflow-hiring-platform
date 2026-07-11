package com.smartict.hr.app.meeting.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
public class MeetingFilterDTO extends BaseFilterDTO {
    private String topic;
    private String meetingNote;
    private LocalDateTime meetingDateFrom;
    private LocalDateTime meetingDateTo;
    private String url;
    private String attendeeNames;
}
