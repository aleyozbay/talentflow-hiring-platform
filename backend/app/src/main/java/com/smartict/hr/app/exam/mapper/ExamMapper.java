package com.smartict.hr.app.exam.mapper;

import com.smartict.hr.app.answer.mapper.AnswerMapper;
import com.smartict.hr.app.exam.dto.ExamCreateRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateResponseDTO;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.question.mapper.QuestionMapper;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring", uses = {QuestionMapper.class})
public interface ExamMapper extends BaseMapper<Exam, ExamCreateRequestDTO, ExamCreateResponseDTO> {
    //to handle adding questions in service layer

    @Override
    @Mapping(target = "questions", ignore = true) // DTO List<Long> -> Entity List<Question> çevirmeyi kapat
    Exam toEntity(ExamCreateRequestDTO dto);

    @Override
    @Mapping(target = "questions", ignore = true) // update'te de kapat
    void updateEntityFromDto(ExamCreateRequestDTO dto, @MappingTarget Exam entity);

    // İstersen toDto'da da ignore edebilirsin; soruları zaten service'te dolduruyorsun:
    @Override
    @Mapping(target = "questions", ignore = true)
    ExamCreateResponseDTO toDto(Exam entity);
}

