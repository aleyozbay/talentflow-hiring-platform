package com.smartict.hr.app.evaluation.mapper;

import com.smartict.hr.app.evaluation.dto.EvaluationRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface EvaluationMapper extends BaseMapper<Evaluation, EvaluationRequest, EvaluationResponse> {
    EvaluationMapper INSTANCE = Mappers.getMapper(EvaluationMapper.class);
}