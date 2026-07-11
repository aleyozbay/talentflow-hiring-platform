package com.smartict.hr.app.evaluation.entity;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Table(name = "evaluation_item")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvaluationItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evaluation_id", nullable = true)
    private Evaluation evaluation;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "evaluation_question", nullable = false)
    private String evaluationQuestion; // Added to match DTOs

    @Column(name = "description")
    private String description;

    @Column(name = "expected_result")
    private String expectedResult;

    @Column(name = "max_score")
    private Integer maxScore;

    @ManyToMany
    @JoinTable(
            name = "evaluation_group_map",
            joinColumns = @JoinColumn(name = "evaluation_item_id"),
            inverseJoinColumns = @JoinColumn(name = "evaluation_group_id")
    )
    private List<EvaluationGroup> groups;

    // Buradaki 'private List<EvaluationGroup> evaluationGroups;' satırını tamamen sildik.
}
