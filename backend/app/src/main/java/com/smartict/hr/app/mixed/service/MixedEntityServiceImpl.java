package com.smartict.hr.app.mixed.service;

import com.smartict.hr.app.mixed.dto.MixedEntityFilterDTO;
import com.smartict.hr.app.mixed.dto.MixedEntityResponseDTO;
import com.smartict.hr.app.application.repository.ApplicationTypeRepository;
import com.smartict.hr.app.question.repository.QuestionGroupRepository;
import com.smartict.hr.app.question.repository.LabelRepository;
import com.smartict.hr.app.evaluationGroup.repository.EvaluationGroupRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class MixedEntityServiceImpl implements MixedEntityService {
    @Autowired
    private ApplicationTypeRepository applicationTypeRepository;
    @Autowired
    private QuestionGroupRepository questionGroupRepository;
    @Autowired
    private LabelRepository labelRepository;
    @Autowired
    private EvaluationGroupRepository evaluationGroupRepository;

    private static final String TYPE_APPLICATION = "Başvuru Türü";
    private static final String TYPE_QUESTION_GROUP = "Soru Grubu";
    private static final String TYPE_LABEL = "Etiket";
    private static final String TYPE_EVALUATION_GROUP = "Değerlendirme Grubu";
    private static final String TYPE_NAME_APPLICATION = "APPLICATION_TYPE";
    private static final String TYPE_NAME_QUESTION_GROUP = "QUESTION_GROUP";
    private static final String TYPE_NAME_LABEL = "LABEL";
    private static final String TYPE_NAME_EVALUATION_GROUP = "EVALUATION_GROUP";

    @Override
    public Page<MixedEntityResponseDTO> readAllWithPagination(Pageable pageable, MixedEntityFilterDTO filter) {
        List<MixedEntityResponseDTO> all = fetchAllEntities();

        // Filtre uygula (typeName, name, description)
        if (filter != null) {
            if (filter.getTypeName() != null && !filter.getTypeName().isEmpty()) {
                all = all.stream()
                         .filter(dto -> dto.getTypeName().equalsIgnoreCase(filter.getTypeName()))
                         .collect(java.util.stream.Collectors.toList());
            }
            if (filter.getName() != null && !filter.getName().isEmpty()) {
                all = all.stream()
                         .filter(dto -> dto.getName() != null && dto.getName().toLowerCase().contains(filter.getName().toLowerCase()))
                         .collect(java.util.stream.Collectors.toList());
            }
            if (filter.getDescription() != null && !filter.getDescription().isEmpty()) {
                all = all.stream()
                         .filter(dto -> dto.getDescription() != null && dto.getDescription().toLowerCase().contains(filter.getDescription().toLowerCase()))
                         .collect(java.util.stream.Collectors.toList());
            }
        }

        all.sort(Comparator.comparing(MixedEntityResponseDTO::getName, String.CASE_INSENSITIVE_ORDER));
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), all.size());
        List<MixedEntityResponseDTO> pageContent = start < end ? all.subList(start, end) : new ArrayList<>();
        return new PageImpl<>(pageContent, pageable, all.size());
    }

    private List<MixedEntityResponseDTO> fetchAllEntities() {
        List<MixedEntityResponseDTO> all = new ArrayList<>();
        applicationTypeRepository.findAll().forEach(appType ->
            all.add(buildDTO(appType.getId(), TYPE_APPLICATION, TYPE_NAME_APPLICATION, appType.getTypeName())));
        questionGroupRepository.findAll().forEach(qGroup ->
            all.add(buildDTO(qGroup.getId(), TYPE_QUESTION_GROUP, TYPE_NAME_QUESTION_GROUP, qGroup.getName())));
        labelRepository.findAll().forEach(label ->
            all.add(buildDTO(label.getId(), TYPE_LABEL, TYPE_NAME_LABEL, label.getName())));
        evaluationGroupRepository.findAll().forEach(eGroup ->
            all.add(buildDTO(eGroup.getId(), TYPE_EVALUATION_GROUP, TYPE_NAME_EVALUATION_GROUP, eGroup.getName())));
        return all;
    }

    private MixedEntityResponseDTO buildDTO(Long id, String type, String typeName, String name) {
        MixedEntityResponseDTO dto = new MixedEntityResponseDTO();
        dto.setId(id);
        dto.setType(type);
        dto.setTypeName(typeName);
        dto.setName(name);
        dto.setDescription("");
        return dto;
    }
}
