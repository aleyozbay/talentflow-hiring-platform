package com.smartict.hr.app.evaluationGroup.mapper;

import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EvaluationGroupMapper extends BaseMapper<EvaluationGroup, EvaluationGroupRequestDTO, EvaluationGroupResponseDTO> {
}