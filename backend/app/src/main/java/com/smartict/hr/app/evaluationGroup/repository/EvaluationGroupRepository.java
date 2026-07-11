package com.smartict.hr.app.evaluationGroup.repository;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EvaluationGroupRepository extends BaseRepository<EvaluationGroup> {
    List<EvaluationGroup> findAllByIsDeletedFalse();
    Optional<EvaluationGroup> findByNameAndIsDeletedFalse(String name);
    EvaluationGroup findByNameIgnoreCase(String name);
}