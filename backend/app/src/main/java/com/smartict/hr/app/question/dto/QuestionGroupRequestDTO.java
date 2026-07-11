package com.smartict.hr.app.question.dto;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class QuestionGroupRequestDTO extends RequestDTO {
    private String name;

    private List<AnswerRequestDTO> answers;
}
