package com.smartict.hr.app.evaluation.mapper;

import com.smartict.hr.app.evaluation.dto.EvaluationItemResultRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultResponse;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.BeanMapping;
import org.mapstruct.Builder;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(
        componentModel = "spring",
        builder = @Builder(disableBuilder = true)
)
public interface EvaluationItemResultMapper
        extends BaseMapper<EvaluationItemResult, EvaluationItemResultRequest, EvaluationItemResultResponse> {

    /* DTO → Entity */
    @Override
    @Mapping(source = "evaluationItemId", target = "evaluationItem.id")
    @Mapping(source = "candidateId", target = "candidate.id")
    @Mapping(source = "personnelId", target = "personnel.id")
    @Mapping(source = "evaluationQuestion", target = "evaluationQuestion")
    @Mapping(source = "candidateAnswer", target = "candidateAnswer")
    @Mapping(source = "result", target = "result")
    @Mapping(source = "note", target = "note")
    @Mapping(source = "expectedAnswer", target = "expectedAnswer")
    EvaluationItemResult toEntity(EvaluationItemResultRequest dto);

    /* Entity → DTO */
    @Override
    @Mapping(source = "evaluation.id", target = "evaluationId")
    @Mapping(source = "evaluationItem.id", target = "evaluationItemId")
    @Mapping(source = "candidate.id", target = "candidateId")
    @Mapping(source = "candidate.firstName", target = "candidateFirstName")
    @Mapping(source = "candidate.lastName", target = "candidateLastName")
    @Mapping(source = "personnel.id", target = "personnelId")
    @Mapping(source = "evaluationQuestion", target = "evaluationQuestion")
    @Mapping(source = "candidateAnswer", target = "candidateAnswer")
    @Mapping(source = "result", target = "result")
    @Mapping(source = "note", target = "note")
    @Mapping(source = "expectedAnswer", target = "expectedAnswer")
    @Mapping(source = "evaluationItem.title", target = "evaluationTitle")
    EvaluationItemResultResponse toDto(EvaluationItemResult entity);

    /* DTO → Entity */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(source = "evaluationItemId", target = "evaluationItem.id")
    @Mapping(source = "candidateId", target = "candidate.id")
    @Mapping(source = "personnelId", target = "personnel.id")
    @Mapping(source = "evaluationQuestion", target = "evaluationQuestion")
    @Mapping(source = "candidateAnswer", target = "candidateAnswer")
    @Mapping(source = "result", target = "result")
    @Mapping(source = "note", target = "note")
    @Mapping(source = "expectedAnswer", target = "expectedAnswer")
    void updateEntityFromDto(EvaluationItemResultRequest dto, @MappingTarget EvaluationItemResult entity);
}