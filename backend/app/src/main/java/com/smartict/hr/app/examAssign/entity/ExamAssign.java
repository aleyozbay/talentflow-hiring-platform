package com.smartict.hr.app.examAssign.entity;

import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.security.entity.User;

import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "exam_assign")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class ExamAssign extends BaseEntity {

    @ManyToOne(optional = false)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", referencedColumnName = "id")
    private User candidate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "is_completed")
    private Boolean isCompleted;

    @Column(name = "score")
    private Integer score;

    @Column(name = "started_at")
    private java.time.LocalDateTime startedAt;


    @ManyToMany
    @JoinTable(
            name = "exam_assign_answer",
            joinColumns = @JoinColumn(name = "exam_assign_id"),
            inverseJoinColumns = @JoinColumn(name = "answer_id")
    )
    private List<Answer> answers = new ArrayList<Answer>();
}