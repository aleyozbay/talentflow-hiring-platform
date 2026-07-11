package com.smartict.hr.app.evaluation.entity;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "evaluation_item_result")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvaluationItemResult extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evaluation_id", nullable = false)
    private Evaluation evaluation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "evaluation_item_id", nullable = false)
    private EvaluationItem evaluationItem;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id")
    private Candidate candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "personnel_id")
    private Personnel personnel;

    //Candidate Answer String'e çevirildi
    @Column(name = "candidate_answer")
    private String candidateAnswer;

    @Column(name = "result")
    private Integer result;

    @Column(name = "note")
    private String note;

    @Column(name = "evaluation_question", nullable = false)
    private String evaluationQuestion; // Added to match DTOs

    @Column(name = "expected_answer", columnDefinition = "TEXT")
    private String expectedAnswer;   // ← Yeni “Beklenen Cevap” kolonu

    //Hangi meeting'de oluşturuldu
    private Long meetingId;

}
