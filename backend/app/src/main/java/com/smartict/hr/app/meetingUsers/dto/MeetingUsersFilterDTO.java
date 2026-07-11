package com.smartict.hr.app.meetingUsers.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class MeetingUsersFilterDTO extends BaseFilterDTO {
    private String meetingNote;
    private Long userId;
    private String date;
    private String url;
    private Integer personnelCount;
    private String firstName;
    private String lastName;
    private String attendeeNames;
    private java.time.LocalDateTime meetingDateFrom;
    private java.time.LocalDateTime meetingDateTo;
    private String meetingDateFromStr;
    private String meetingDateToStr;

    public void setMeetingDateFrom(String meetingDateFromStr) {
        this.meetingDateFromStr = meetingDateFromStr;
        if (meetingDateFromStr != null && !meetingDateFromStr.isEmpty()) {
            this.meetingDateFrom = java.time.LocalDateTime.parse(meetingDateFromStr);
        }
    }
    public void setMeetingDateTo(String meetingDateToStr) {
        this.meetingDateToStr = meetingDateToStr;
        if (meetingDateToStr != null && !meetingDateToStr.isEmpty()) {
            this.meetingDateTo = java.time.LocalDateTime.parse(meetingDateToStr);
        }
    }

    // Lombok getter/setter kullanılıyor, ekstra metotlara gerek yok...
}
