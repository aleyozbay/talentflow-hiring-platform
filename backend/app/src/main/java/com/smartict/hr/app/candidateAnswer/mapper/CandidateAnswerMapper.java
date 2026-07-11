package com.smartict.hr.app.candidateAnswer.mapper;

import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerRequest;
import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerResponse;
import com.smartict.hr.app.candidateAnswer.entity.CandidateAnswer;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.*;

@Mapper(componentModel = "spring", builder = @Builder(disableBuilder = true))
public interface CandidateAnswerMapper
        extends BaseMapper<CandidateAnswer, CandidateAnswerRequest, CandidateAnswerResponse> {

    /* DTO ➜ Entity */
    @Override
    @Mapping(source = "candidateId", target = "candidate.id")
    @Mapping(source = "examId",     target = "exam.id")
    @Mapping(source = "questionId", target = "question.id")
    @Mapping(source = "answerId",   target = "answer.id")
    CandidateAnswer toEntity(CandidateAnswerRequest dto);

    /* Entity ➜ DTO */
    @Override
    @Mapping(source = "candidate.id", target = "candidateId")
    @Mapping(source = "exam.id",      target = "examId")
    @Mapping(source = "question.id",  target = "questionId")
    @Mapping(source = "answer.id",    target = "answerId")
    CandidateAnswerResponse toDto(CandidateAnswer entity);

    @BeanMapping(ignoreByDefault = true)
    @Mapping(target = "isSelected",  source = "isSelected")
    @Mapping(target = "textAnswer",  source = "textAnswer")
    @Mapping(source = "candidateId", target = "candidate.id")
    @Mapping(source = "examId",      target = "exam.id")
    @Mapping(source = "questionId",  target = "question.id")
    @Mapping(source = "answerId",    target = "answer.id")
    void updateEntityFromDto(CandidateAnswerRequest dto,
                             @MappingTarget CandidateAnswer entity);
}
