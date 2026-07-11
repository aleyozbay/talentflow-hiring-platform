package com.smartict.hr.app.examAssign.dto;

import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class ExamAssignRequestDTO extends RequestDTO {
    private Long examId;
    private Long candidateId;
    private Boolean isCompleted;
    private Integer score;
    private LocalDate dueDate;
}
