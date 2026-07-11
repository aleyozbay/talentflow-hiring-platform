package com.smartict.hr.app.question.repository;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.entity.QuestionLabel;
import com.smartict.hr.base.repository.BaseRepository;

import java.util.List;

public interface QuestionLabelRepository extends BaseRepository <QuestionLabel>{
    List<QuestionLabel> findByQuestionId(Long questionId);
    List<QuestionLabel> findByLabelId(Long labelId);
}