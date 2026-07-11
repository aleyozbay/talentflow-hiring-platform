package com.smartict.hr.app.exam.service;

import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.exam.dto.ExamAddQuestionRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateResponseDTO;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.base.service.BaseService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Map;

public interface ExamService extends BaseService<ExamCreateRequestDTO, ExamCreateResponseDTO> {
    Exam findExamById(Long id);

    ExamCreateResponseDTO readQuestionExamId(Long exam_id);

    QuestionExamResponseDTO questionExamDeleteByExamId(long id);

    List<Long> addQuestions(Long examId, ExamAddQuestionRequestDTO request);

    int CandidateExam(Long candidateId, Long examId);

    List<CandidateResponseDTO> findCandidatesAssignedToExam(Long examId);

    boolean submit(long candidateId, long examId);

    Map<String, Object> readQuestionWithRealAndSelectedAnswers(Long examId, Long candidateId);

    ResponseEntity<String> deleteQuestionLink(QuestionExamRequestDTO dto);
    boolean canExamBeDeleted(Long examId);

    // Sınavın toplam puanını hesaplar
    Integer calculateTotalScore(Long examId);

    void refreshAndPersistTotalScore(Long examId);

    void refreshAndPersistTotalScoresByQuestionId(Long questionId);

    // Adayın sınav durumunu (başlangıç saati, verdiği cevaplar vs.) getirir veya başlatır
    Map<String, Object> getExamState(Long candidateId, Long examId);
}
