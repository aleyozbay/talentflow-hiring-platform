package com.smartict.hr.app.candidateAnswer.repository;

import com.smartict.hr.app.candidateAnswer.entity.CandidateAnswer;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CandidateAnswerRepository extends BaseRepository<CandidateAnswer> {
    Optional<CandidateAnswer> findByIdAndIsDeletedFalse(Long id);
    List<CandidateAnswer> findAllByCandidateIdAndExamId(Long candidateId, Long examId);
    Optional<CandidateAnswer> findByCandidateIdAndExamIdAndQuestionId(Long candidateId, Long examId, Long questionId);
}
