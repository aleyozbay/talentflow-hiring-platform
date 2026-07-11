package com.smartict.hr.app.evaluation.repository;

import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EvaluationRepository extends BaseRepository<Evaluation> {
    long countByIsDeletedFalse();
    Evaluation findByCandidateId(Long id);
}
