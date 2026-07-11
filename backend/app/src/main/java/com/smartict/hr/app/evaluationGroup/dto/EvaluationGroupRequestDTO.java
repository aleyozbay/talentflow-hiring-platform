package com.smartict.hr.app.evaluationGroup.dto;

import com.smartict.hr.base.dto.RequestDTO;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationGroupRequestDTO extends RequestDTO {
    private String name;
}