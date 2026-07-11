package com.smartict.hr.app.answer.service;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.base.service.BaseService;
import java.util.List;

public interface AnswerService extends BaseService<AnswerRequestDTO, AnswerResponseDTO> {
    public List<AnswerResponseDTO> getAnswersOfQuestion(Long id);
    public List<Answer> findAllById(List<Long> answerIds);
    public Answer findById(Long id);
    public List<Answer> findAllAnswer();
    public void deleteAnswer(Answer answer);
    public void saveAnswer(Answer answer);
    public List<Answer> findAllByQuestionId(Long questionId);
    AnswerResponseDTO toDto(Answer answer);
}