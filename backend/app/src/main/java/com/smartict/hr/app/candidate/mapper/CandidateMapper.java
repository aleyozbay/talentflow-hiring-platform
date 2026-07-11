package com.smartict.hr.app.candidate.mapper;

import com.smartict.hr.base.mapper.BaseMapper;
import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.dto.CandidateRequestDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CandidateMapper extends BaseMapper<Candidate, CandidateRequestDTO, CandidateResponseDTO> {
    @Override
    @Mapping(target = "applicationType", ignore = true)
    CandidateResponseDTO toDto(Candidate entity);

}
