package com.smartict.hr.app.candidateAnswer.entity;

import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "candidate_answer",
        indexes = {
                @Index(name = "idx_candidate_answer_candidate", columnList = "candidate_id"),
                @Index(name = "idx_candidate_answer_exam",      columnList = "exam_id"),
                @Index(name = "idx_candidate_answer_question",  columnList = "question_id")
        })
public class CandidateAnswer extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)  @JoinColumn(name = "candidate_id", nullable = false)
    private Candidate candidate;

    @ManyToOne(fetch = FetchType.LAZY)  @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY)  @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @ManyToOne(fetch = FetchType.LAZY)  @JoinColumn(name = "answer_id")
    private Answer answer;

    @Column(name = "is_selected")
    private Boolean isSelected;

    @Column(name = "text_answer")
    private String textAnswer;
}
