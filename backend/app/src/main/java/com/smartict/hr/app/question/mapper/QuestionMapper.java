package com.smartict.hr.app.question.mapper;

import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.mapper.AnswerMapper;
import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = AnswerMapper.class)
public interface QuestionMapper
        extends BaseMapper<Question, QuestionRequestDTO, QuestionResponseDTO> {

    // Entity -> Response DTO
    @Override
    @Mapping(target = "answers", source = "answers")
    @Mapping(target = "questionGroupName", source = "questionGroup.name")
    @Mapping(target = "labelNames", source = "labels", qualifiedByName = "mapLabelNames")
    QuestionResponseDTO toDto(Question question);

    // DTO -> Entity güncelleme (update)
    @Override
    @Mapping(target = "answers", ignore = true)
    @Mapping(target = "questionGroup", ignore = true)
    @Mapping(target = "labels", ignore = true)
    void updateEntityFromDto(QuestionRequestDTO dto, @MappingTarget Question entity);

    // ResponseDTO -> Entity dönüşümü
    @Mapping(target = "questionGroup", ignore = true)
    @Mapping(target = "labels", ignore = true)
    Question toEntityFromResponse(QuestionResponseDTO question);

    // Label listesinden sadece isimleri alan dönüşüm metodu
    @Named("mapLabelNames")
    default List<String> mapLabelNames(List<Label> labels) {
        if (labels == null) return Collections.emptyList();
        return labels.stream()
                .map(Label::getName)
                .collect(Collectors.toList());
    }

}
