package com.smartict.hr.app.answer.mapper;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.base.mapper.BaseMapper;
import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AnswerMapper extends BaseMapper<Answer, AnswerRequestDTO, AnswerResponseDTO> {
    @Override
    @Mapping(target = "questionId", source = "question.id")
    AnswerResponseDTO toDto(Answer answer);

    Answer toEntity(AnswerRequestDTO dto);

}
