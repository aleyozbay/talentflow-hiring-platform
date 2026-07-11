package com.smartict.hr.app.application.mapper;

import com.smartict.hr.app.application.dto.ApplicationTypeRequestDTO;
import com.smartict.hr.app.application.dto.ApplicationTypeResponseDTO;
import com.smartict.hr.app.application.entity.ApplicationType;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ApplicationTypeMapper extends BaseMapper<ApplicationType, ApplicationTypeRequestDTO, ApplicationTypeResponseDTO> {


}
