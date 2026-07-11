package com.smartict.hr.app.question.dto;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.question.Difficulty;
import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class QuestionRequestDTO extends RequestDTO {
    private String questionText;
    private int questionPoint;
    private List<AnswerRequestDTO> answers;
    private Long questionGroupId;                // Group ID
    private List<Long> labelIds;                 // Label ID list
    private String questionType;
    private Difficulty difficulty;

}