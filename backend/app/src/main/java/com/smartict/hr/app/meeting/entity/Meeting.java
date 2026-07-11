package com.smartict.hr.app.meeting.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "meeting")
public class Meeting extends BaseEntity {
    @Column(name = "meeting_date")
    private LocalDateTime meetingDate;
    private String meetingUrl;
    private String meetingNote;

}

