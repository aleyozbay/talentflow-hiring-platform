package com.smartict.hr.app.examAssign.mapper;

import com.smartict.hr.base.mapper.BaseMapper;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.app.examAssign.dto.ExamAssignRequestDTO;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ExamAssignMapper extends BaseMapper<ExamAssign, ExamAssignRequestDTO, ExamAssignResponseDTO> {



    @Override
    @Mapping(source = "exam.id", target = "examId")
    @Mapping(source = "exam.name", target = "examName")
    @Mapping(source = "exam.type", target = "examType")
    @Mapping(source = "candidate.id", target = "candidateId")
    @Mapping(source = "candidate.username", target = "candidateName")
    @Mapping(target = "answers", source = "answers")
    @Mapping(source = "created_at", target = "createdAt")
    @Mapping(source = "startedAt", target = "startedAt")
    ExamAssignResponseDTO toDto(ExamAssign entity);

    @Override
    @Mapping(target = "exam", ignore = true)
    @Mapping(target = "candidate", ignore = true)
    ExamAssign toEntity(ExamAssignRequestDTO dto);
}