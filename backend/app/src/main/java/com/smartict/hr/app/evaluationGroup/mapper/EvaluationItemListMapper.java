package com.smartict.hr.app.evaluationGroup.mapper;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface EvaluationItemListMapper extends BaseMapper<EvaluationItemList, EvaluationItemListRequestDTO, EvaluationItemListResponseDTO> {

}
