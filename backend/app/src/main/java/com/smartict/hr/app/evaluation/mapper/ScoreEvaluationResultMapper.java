package com.smartict.hr.app.evaluation.mapper;

import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultRequest;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultResponse;
import com.smartict.hr.app.evaluation.entity.ScoreEvaluationResult;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.*;

@Mapper(
        componentModel = "spring",
        builder = @Builder(disableBuilder = true)
)
public interface ScoreEvaluationResultMapper
        extends BaseMapper<ScoreEvaluationResult, ScoreEvaluationResultRequest, ScoreEvaluationResultResponse> {

    /* DTO -> Entity */
    @Override
    @Mapping(source = "evaluationId", target = "evaluation.id")
    @Mapping(source = "candidateId",  target = "candidate.id")
    @Mapping(source = "personnelId",  target = "personnel.id")
    ScoreEvaluationResult toEntity(ScoreEvaluationResultRequest dto);

    /* Entity -> DTO */
    @Override
    @Mapping(source = "evaluation.id", target = "evaluationId")
    @Mapping(source = "candidate.id",  target = "candidateId")
    @Mapping(source = "personnel.id",  target = "personnelId")
    ScoreEvaluationResultResponse toDto(ScoreEvaluationResult entity);

    /* PATCH / UPDATE */
    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "note",  source = "note")
    @Mapping(target = "score", source = "score")
    @Mapping(source = "evaluationId", target = "evaluation.id")
    @Mapping(source = "candidateId",  target = "candidate.id")
    @Mapping(source = "personnelId",  target = "personnel.id")
    void updateEntityFromDto(ScoreEvaluationResultRequest dto,
                             @MappingTarget ScoreEvaluationResult entity);
}
