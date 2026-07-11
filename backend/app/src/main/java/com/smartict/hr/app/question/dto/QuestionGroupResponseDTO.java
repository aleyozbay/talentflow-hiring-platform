package com.smartict.hr.app.question.dto;

import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class QuestionGroupResponseDTO extends ResponseDTO {
    private String name;

    private List<AnswerResponseDTO> answers;
}