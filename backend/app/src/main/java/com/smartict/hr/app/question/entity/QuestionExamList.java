package com.smartict.hr.app.question.entity;

import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(name = "question_exam_list")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class QuestionExamList extends BaseEntity {
    @Column(name = "question_id", nullable = false)
    private Long questionId;

    @Column(name = "exam_id", nullable = false)
    private Long examId;
}
