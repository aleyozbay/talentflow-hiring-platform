package com.smartict.hr.app.question.mapper;

import com.smartict.hr.app.question.dto.QuestionGroupRequestDTO;
import com.smartict.hr.app.question.dto.QuestionGroupResponseDTO;
import com.smartict.hr.app.question.entity.QuestionGroup;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface QuestionGroupMapper extends BaseMapper<QuestionGroup, QuestionGroupRequestDTO, QuestionGroupResponseDTO> {
}