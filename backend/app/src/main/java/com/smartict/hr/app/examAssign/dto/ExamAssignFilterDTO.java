package com.smartict.hr.app.examAssign.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class ExamAssignFilterDTO extends BaseFilterDTO {
    private String examName;
    private Long candidateId;
    private String status;
    private String date;
    private Integer duration;
    private Integer numberOfQuestions;
    private String type;
    private Integer activeCount;
}
