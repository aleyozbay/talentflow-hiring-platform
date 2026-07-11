package com.smartict.hr.app.personnel.mapper;

import com.smartict.hr.app.personnel.dto.PersonnelRequestDTO;
import com.smartict.hr.app.personnel.dto.PersonnelResponseDTO;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface PersonnelMapper extends BaseMapper<Personnel, PersonnelRequestDTO, PersonnelResponseDTO> {

}
