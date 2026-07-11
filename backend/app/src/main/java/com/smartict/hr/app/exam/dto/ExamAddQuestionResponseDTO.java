package com.smartict.hr.app.exam.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class ExamAddQuestionResponseDTO extends ResponseDTO {
    List<Long> questionIds;
}
