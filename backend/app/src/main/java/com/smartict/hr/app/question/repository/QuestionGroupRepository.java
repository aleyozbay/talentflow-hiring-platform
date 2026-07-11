package com.smartict.hr.app.question.repository;

import com.smartict.hr.app.question.entity.QuestionGroup;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface QuestionGroupRepository extends BaseRepository<QuestionGroup> {
    boolean existsByNameIgnoreCase(String Name);
}