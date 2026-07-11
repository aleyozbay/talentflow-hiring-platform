package com.smartict.hr.app.answer.entity;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "answer")

public class Answer extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "answer_text", nullable = false)
    @NotBlank
    private String answerText="";

    @Column(name = "is_correct", nullable = true)
    private Boolean isCorrect;

}

