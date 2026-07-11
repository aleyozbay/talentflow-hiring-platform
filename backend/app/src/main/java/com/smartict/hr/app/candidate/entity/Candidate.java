package com.smartict.hr.app.candidate.entity;

import com.smartict.hr.app.security.entity.User;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Entity
@Table
@NoArgsConstructor
@AllArgsConstructor
public class Candidate extends User {

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private String phone;

    private String address;

    @Column(name = "cv_url")
    private String cvUrl;

    private Boolean kvkk;

    @Column(name = "task_url")
    private String taskUrl;

    private String email;

    @Transient
    private Long applicationType;

    @Column(name = "accepted")
    private Boolean accepted;

}
