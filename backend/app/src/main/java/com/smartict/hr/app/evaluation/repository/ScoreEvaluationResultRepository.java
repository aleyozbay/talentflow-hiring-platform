package com.smartict.hr.app.evaluation.repository;

import com.smartict.hr.app.evaluation.entity.ScoreEvaluationResult;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScoreEvaluationResultRepository extends BaseRepository<ScoreEvaluationResult> {
    List<ScoreEvaluationResult> findByEvaluationId(Long evaluationId);
    void deleteByEvaluationId(Long id);
}
