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
public class EvaluationItemListRequestDTO extends RequestDTO {
    private long evaluationItemId;
    private long evaluationGroupId;
}
