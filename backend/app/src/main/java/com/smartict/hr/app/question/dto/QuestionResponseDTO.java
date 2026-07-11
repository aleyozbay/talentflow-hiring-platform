package com.smartict.hr.app.question.dto;

import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.question.Difficulty;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class QuestionResponseDTO extends ResponseDTO {
    private Long examId;
    private String questionText;
    private int questionPoint;
    private List<AnswerResponseDTO> answers;
    private String questionGroupName;            // Group Name
    private List<String> labelNames;             // Label name list
    private String questionType;
    private Difficulty difficulty;
}