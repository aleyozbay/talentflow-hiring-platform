package com.smartict.hr.app.evaluation.mapper;

import com.smartict.hr.app.evaluation.dto.EvaluationItemRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Builder;

@Mapper(
        componentModel = "spring",
        builder = @Builder(disableBuilder = true)
)
public interface EvaluationItemMapper
        extends BaseMapper<EvaluationItem, EvaluationItemRequest, EvaluationItemResponse> {

    /* DTO -> Entity */
    @Override
    @Mapping(source = "evaluationId", target = "evaluation.id")
    @Mapping(source = "evaluationQuestion", target = "evaluationQuestion")
    EvaluationItem toEntity(EvaluationItemRequest dto);

    /* Entity -> DTO */
    @Override
    @Mapping(source = "evaluation.id", target = "evaluationId")
    @Mapping(source = "evaluationQuestion", target = "evaluationQuestion")
    EvaluationItemResponse toDto(EvaluationItem entity);

    /* PATCH  */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "title", source = "title")
    @Mapping(target = "evaluationQuestion", source = "evaluationQuestion")
    @Mapping(target = "description", source = "description")
    @Mapping(target = "expectedResult", source = "expectedResult")
    @Mapping(target = "maxScore", source = "maxScore")
    @Mapping(source = "evaluationId", target = "evaluation.id")
    void updateEntityFromDto(EvaluationItemRequest dto, @MappingTarget EvaluationItem entity);
}