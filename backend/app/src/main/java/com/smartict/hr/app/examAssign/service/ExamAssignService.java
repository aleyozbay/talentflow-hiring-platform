package com.smartict.hr.app.examAssign.service;

import com.smartict.hr.app.examAssign.dto.ExamAssignFilterDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignRequestDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseService;
import org.springframework.data.domain.Page;

import java.util.List;

public interface ExamAssignService extends BaseService<ExamAssignRequestDTO, ExamAssignResponseDTO> {
    List<ExamAssignResponseDTO> getAssignmentsByExamId(Long examId);
    Page<ExamAssignResponseDTO> getAssignmentsByCandidateId(Long candidateId, ExamAssignFilterDTO filter, PaginationRequestDTO paginationRequest);
    ExamAssignResponseDTO assignAnswersToExam(Long examAssignId, List<Long> answerIds);
    long countByCandidateId(Long candidateId);
    void removeAssignment(Long candidateId, Long examId);
    boolean deleteControl(Long id);
    boolean assignControl(Long examId);
    // Sınav-aday atamasını oluşturur, sınavın toplam puanı 100 ise atama yapar, değilse false döner
    boolean createExamAssignIfValid(ExamAssignRequestDTO dto);
    // Sadece sınavın toplam puanı 100 mü kontrolü
    boolean checkExamTotalScore(Long examId);
    // Candidate ID ve Exam ID'ye göre ExamAssign kaydını getirir
    ExamAssign findByCandidateIdAndExamId(Long candidateId, Long examId);
    void deleteAllByCandidateId(Long id);
}
