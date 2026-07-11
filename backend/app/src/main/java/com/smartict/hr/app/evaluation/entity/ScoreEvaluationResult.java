package com.smartict.hr.app.evaluation.entity;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "score_evaluation_result")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScoreEvaluationResult extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evaluation_id", nullable = false)
    private Evaluation evaluation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id")
    private Candidate candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "personnel_id")
    private Personnel personnel;

    @Column(name = "note")
    private String note;

    @Column(name = "score")
    private Integer score;
}
