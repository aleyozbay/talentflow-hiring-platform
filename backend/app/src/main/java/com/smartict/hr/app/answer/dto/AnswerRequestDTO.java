package com.smartict.hr.app.answer.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AnswerRequestDTO extends RequestDTO {
    Long questionId;
    String answerText;
    Boolean isCorrect;
}

