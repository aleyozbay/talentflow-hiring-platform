package com.smartict.hr.app.topic.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "topic")
public class Topic extends BaseEntity {

    @Column(name = "question_type", nullable = false)
    private String questionType;
}
