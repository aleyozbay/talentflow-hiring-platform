package com.smartict.hr.app.exam.dto;

import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ExamCreateResponseDTO extends ResponseDTO {
    private String name;
    private String type;
    private Integer totalScore;
    private Integer duration;
    private List<QuestionResponseDTO> questions;
    private String examDescription;
    private Integer totalQuestions;
}
