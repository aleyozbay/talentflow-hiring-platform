package com.smartict.hr.app.exam.dto;

import com.smartict.hr.base.dto.BaseFilterDTO;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class ExamFilterDTO extends BaseFilterDTO {
    private String name;
    private String type;
    private Integer questionCount;
    private Integer duration;

    // API'den gelen 'totalQuestions' parametresi ile de filtreleme yapılabilsin
    public void setTotalQuestions(Integer totalQuestions) {
        this.questionCount = totalQuestions;
    }
}
