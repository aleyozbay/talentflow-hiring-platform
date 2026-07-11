package com.smartict.hr.app.question.mapper;

import com.smartict.hr.app.question.dto.LabelRequestDTO;
import com.smartict.hr.app.question.dto.LabelResponseDTO;
import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface LabelMapper extends BaseMapper<Label, LabelRequestDTO, LabelResponseDTO> {
}