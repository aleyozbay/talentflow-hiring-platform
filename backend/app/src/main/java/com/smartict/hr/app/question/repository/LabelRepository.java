package com.smartict.hr.app.question.repository;

import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.base.repository.BaseRepository;  // BaseRepository importu
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LabelRepository extends BaseRepository<Label> {
    boolean existsByNameIgnoreCase(String name);
}