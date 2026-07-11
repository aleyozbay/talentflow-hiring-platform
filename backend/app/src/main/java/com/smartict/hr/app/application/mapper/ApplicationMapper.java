package com.smartict.hr.app.application.mapper;

import com.smartict.hr.app.application.dto.ApplicationRequestDTO;
import com.smartict.hr.app.application.dto.ApplicationResponseDTO;
import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ApplicationMapper extends BaseMapper<Application, ApplicationRequestDTO, ApplicationResponseDTO> {

    @Override
    @Mapping(target = "applicationType", ignore = true)
    @Mapping(target = "candidates", ignore = true)
    ApplicationResponseDTO toDto(Application entity);

    @Override
    Application toEntity(ApplicationRequestDTO dto);

}
