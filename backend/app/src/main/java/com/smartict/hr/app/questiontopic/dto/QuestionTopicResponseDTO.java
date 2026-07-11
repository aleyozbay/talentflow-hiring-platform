package com.smartict.hr.app.questiontopic.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class QuestionTopicResponseDTO extends ResponseDTO {
    private long questionId;
    private long topicId;
}
