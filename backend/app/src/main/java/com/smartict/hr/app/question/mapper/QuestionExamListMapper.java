package com.smartict.hr.app.question.mapper;


import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface QuestionExamListMapper extends BaseMapper<QuestionExamList, QuestionExamRequestDTO, QuestionExamResponseDTO> {
}
