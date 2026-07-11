package com.smartict.hr.app.exam.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ExamAddQuestionRequestDTO extends RequestDTO {
    List<Long> questionIds;
}
