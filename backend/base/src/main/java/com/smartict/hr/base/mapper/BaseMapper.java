package com.smartict.hr.base.mapper;

import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.base.dto.ResponseDTO;
import com.smartict.hr.base.entity.BaseEntity;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

public interface BaseMapper<
        E extends BaseEntity,
        REQ extends RequestDTO,
        RES extends ResponseDTO> {

    RES toDto(E entity); // Entity -> Response

    E toEntity(REQ dto); // Request -> Entity

    List<RES> toDto(List<E> entity);

    List<E> toEntity(List<REQ> dto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "created_by", ignore = true)
    @Mapping(target = "created_at", ignore = true)
    @Mapping(target = "updated_by", ignore = true)
    @Mapping(target = "updated_at", ignore = true)
    void updateEntityFromDto(REQ dto, @MappingTarget E entity);
}



