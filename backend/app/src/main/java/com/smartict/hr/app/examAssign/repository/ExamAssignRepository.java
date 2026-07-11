package com.smartict.hr.app.examAssign.repository;

import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamAssignRepository extends BaseRepository<ExamAssign> {
    List<ExamAssign> findByExamId(Long examId);
    List<ExamAssign> findByCandidateId(Long candidateId);
    long countByCandidateId (Long candidateId);
    void deleteByCandidateIdAndExamId(Long candidateId, Long examId);
    ExamAssign findByCandidateIdAndExamId(Long candidateId, Long examId);
    void deleteAllByCandidateId(Long id);
}

