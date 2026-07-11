package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.base.service.BaseService;

import java.util.List;

public interface QuestionExamListService extends BaseService<QuestionExamRequestDTO, QuestionExamResponseDTO> {
     Integer getNumberOfQuestions(Long examId);
     void deleteQuestionExamListByExamId(long id);
     List<Long> readAllQue(Long examId);
     QuestionExamList findByExamIdAndQuestionId(Long examId, Long questionId);
     List<QuestionExamList> findByQuestionId(Long questionId);
}
