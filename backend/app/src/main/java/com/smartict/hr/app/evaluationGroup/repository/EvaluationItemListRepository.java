package com.smartict.hr.app.evaluationGroup.repository;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;
import com.smartict.hr.base.repository.BaseRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EvaluationItemListRepository extends BaseRepository <EvaluationItemList>{
    @Transactional
    void deleteByEvaluationGroupId(Long evaluationGroupId);

    @Transactional
    void deleteByEvaluationItemId(Long evaluationItemId);

    List<EvaluationItemList> findByEvaluationItemId(Long evaluationItemId);

    List<EvaluationItemList> findAllByEvaluationGroupId(Long evaluationGroupId);

    List<EvaluationItemList> findAllByEvaluationGroupIdAndIsDeletedFalse(
            Long evaluationGroupId
    );

}