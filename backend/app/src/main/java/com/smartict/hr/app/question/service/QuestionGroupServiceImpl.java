package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.dto.QuestionGroupRequestDTO;
import com.smartict.hr.app.question.dto.QuestionGroupResponseDTO;
import com.smartict.hr.app.question.entity.QuestionGroup;
import com.smartict.hr.app.question.mapper.QuestionGroupMapper;
import com.smartict.hr.app.question.repository.QuestionGroupRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Lazy;
import com.smartict.hr.app.question.service.QuestionService;
import com.smartict.hr.app.question.service.QuestionExamListService;
import com.smartict.hr.app.question.service.LabelService;


@Service
public class QuestionGroupServiceImpl extends BaseServiceImpl<QuestionGroup, QuestionGroupRequestDTO, QuestionGroupResponseDTO>
        implements QuestionGroupService {
    private final QuestionService questionService;
    private final QuestionGroupRepository questionGroupRepository;

    public QuestionGroupServiceImpl(
            QuestionGroupRepository repository,
            QuestionGroupMapper mapper,
            @Lazy QuestionService questionService
    ) {
        super(repository, mapper);
        this.questionGroupRepository = repository;
        this.questionService = questionService;
    }


    // Verilen ID'ye göre QuestionGroup getirir; yoksa hata fırlatır
    public QuestionGroup findById(Long id) {
        return questionGroupRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("QuestionGroup not found"));
    }
    public boolean deleteControl(Long groupId) {

        boolean usedInQuestion =
                !questionService.findByQuestionGroupId(groupId).isEmpty();

        return !usedInQuestion;
    }
    @Override
    public boolean delete(Long id) {

        if (!deleteControl(id)) {
            throw new RuntimeException(
                    "Bu soru grubu başka yerde kullanıldığı için silinemez."
            );
        }

        return super.delete(id);
    }
    @Override
    public QuestionGroupResponseDTO create(QuestionGroupRequestDTO dto) {

        if (questionGroupRepository.existsByNameIgnoreCase(dto.getName().trim())) {
            throw new RuntimeException("Bu isimde bir soru grubu zaten mevcut.");
        }

        return super.create(dto);
    }
}