package com.smartict.hr.app.question.converter;

import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.entity.QuestionGroup;
import com.smartict.hr.app.question.repository.LabelRepository;
import com.smartict.hr.app.question.repository.QuestionGroupRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
public class QuestionConverter {

    private final QuestionGroupRepository questionGroupRepository;
    private final LabelRepository labelRepository;

    public void setRelations(Question question, QuestionRequestDTO dto) {

        // QuestionGroup set et
        Long groupId = dto.getQuestionGroupId();
        if (groupId != null) {
            QuestionGroup group = questionGroupRepository.findById(groupId)
                    .orElseThrow(() -> new EntityNotFoundException("Question group not found with id: " + groupId));
            question.setQuestionGroup(group);
        } else {
            question.setQuestionGroup(null);
        }

        // Label listesi set et
        List<Long> labelIds = dto.getLabelIds();
        if (labelIds != null && !labelIds.isEmpty()) {
            List<Label> labels = labelRepository.findAllById(labelIds);
            question.setLabels(labels);
        } else {
            question.setLabels(Collections.emptyList());
        }
    }
}
