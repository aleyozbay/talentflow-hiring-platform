package com.smartict.hr.app.questiontopic.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.*;

@Getter
@Setter
public class QuestionTopicRequestDTO extends RequestDTO {
    private long questionId;
    private long topicId;
}
