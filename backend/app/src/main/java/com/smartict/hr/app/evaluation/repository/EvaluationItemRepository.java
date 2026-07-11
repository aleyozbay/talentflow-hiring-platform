package com.smartict.hr.app.evaluation.repository;

import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvaluationItemRepository
        extends BaseRepository<EvaluationItem> {

    // Evaluation’a göre item listesi
    List<EvaluationItem> findEvaluationItemsByEvaluation_Id(Long evaluationId);

    // ID ile tek item
    EvaluationItem findEvaluationItemById(Long id);

    // Tüm silinmemiş item sayısı
    long countByIsDeletedFalse();

    // Evaluation’a göre silinmemiş item sayısı
    long countByEvaluation_IdAndIsDeletedFalse(Long evaluationId);
}
