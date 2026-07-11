package com.smartict.hr.app.evaluationGroup.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "evaluation_group")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvaluationGroup extends BaseEntity {

    @Column(nullable = false)
    private String name;
}