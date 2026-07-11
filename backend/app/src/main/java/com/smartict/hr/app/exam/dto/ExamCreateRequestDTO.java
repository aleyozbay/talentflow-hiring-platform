package com.smartict.hr.app.exam.dto;

import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ExamCreateRequestDTO extends RequestDTO {
    private String name;
    private String examDescription;
    private String type;
    private Integer totalScore;
    private Integer duration;
    private List<Long> questions ;
}
