package com.smartict.hr.app.exam.entity;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.entity.BaseEntity;
import com.smartict.hr.common.constant.enums.EnumExam;
import jakarta.persistence.Entity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "exam")
public class Exam extends BaseEntity {
    @Column(name = "name")
    private String name;

    @Enumerated(EnumType.STRING)
    private EnumExam type;

    @Column(name = "total_score")
    private Integer totalScore;

    @Column(name = "duration")
    private Integer duration;

    @Column(name = "exam_description", nullable = false)
    private String examDescription;

   //@OneToMany(fetch = FetchType.LAZY)
  // private List<Question> questions;

    /*@OneToMany(mappedBy = "exam", cascade = CascadeType.ALL)
    private List<ExamAssign> assignments;*/
    @OneToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "question_exam_list",
            joinColumns = @JoinColumn(name = "exam_id"),
            inverseJoinColumns = @JoinColumn(name = "question_id")
    )
    private List<Question> questions;

}
