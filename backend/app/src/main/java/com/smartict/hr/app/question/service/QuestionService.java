package com.smartict.hr.app.question.service;


import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.service.BaseService;

import java.util.List;
import java.util.Optional;

public interface QuestionService extends BaseService<QuestionRequestDTO, QuestionResponseDTO> {
    Question findById(Long id);
    QuestionResponseDTO createQuestionWithAnswers(QuestionRequestDTO dto);
    Question assignQuestionAnswers(QuestionRequestDTO dto);
    //void updateQuestionFromDto(QuestionRequestDTO dto, Question question);
    //Question toEntityFromResponse(QuestionResponseDTO dto);
    QuestionResponseDTO readQuestionById(Long id);
    Optional<Question> findByIdAndIsDeletedFalse(Long id);
    List<Question> findQuestionsByExamId(Long examId);
    List <QuestionResponseDTO> createQuestionWithAnswers(List<QuestionRequestDTO> dtos);
    boolean canQuestionBeDeleted(Long questionId);
    List<Question> findByQuestionGroupId(Long groupId);

}