package com.smartict.hr.app.meetingUsers.entity;

import com.smartict.hr.app.meeting.entity.Meeting;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "meeting_users")
public class MeetingUsers extends BaseEntity {

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false, referencedColumnName = "id")
    private User user;

    @OneToOne
    @JoinColumn(name = "meeting_id", nullable = false, referencedColumnName = "id")
    private Meeting meeting;



}
