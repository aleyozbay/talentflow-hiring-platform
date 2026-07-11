package com.smartict.hr.app.questiontopic.entity;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.topic.entity.Topic;
import com.smartict.hr.base.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;


@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "question_topic")
public class QuestionTopic extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id",nullable = false)
    private Question question;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "topic_id",nullable = false)
    private Topic topic;


}
