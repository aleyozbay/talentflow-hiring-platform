package com.smartict.hr.app.evaluationGroup.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationItemListResponseDTO extends ResponseDTO
{
    private long evaluationItemId;
    private long evaluationGroupId;
}
