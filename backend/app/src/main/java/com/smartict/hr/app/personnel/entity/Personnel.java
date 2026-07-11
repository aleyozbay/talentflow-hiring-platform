package com.smartict.hr.app.personnel.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.smartict.hr.base.entity.BaseEntity;
import com.smartict.hr.common.constant.enums.EnumRole;
import com.smartict.hr.app.security.entity.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.*;
import lombok.experimental.SuperBuilder;
import com.smartict.hr.app.meeting.entity.Meeting;
import java.util.List;

@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "personnel")
@Builder(toBuilder = true)
public class Personnel extends User {

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Column(name = "phone")
    private String phone;

    @Column(name = "email")
    private String email;

    @Column(name = "address")
    private String address;

}