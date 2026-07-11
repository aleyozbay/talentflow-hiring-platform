package com.smartict.hr.app.question.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class QuestionExamResponseDTO extends ResponseDTO {
    private long questionId;
    private long examId;
}
