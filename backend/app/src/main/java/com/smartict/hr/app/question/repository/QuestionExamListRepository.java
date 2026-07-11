package com.smartict.hr.app.question.repository;


import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

@Repository
public interface QuestionExamListRepository extends BaseRepository<QuestionExamList> {
    List<Long> findExamIdListByQuestionId(Long questionId);
    List<QuestionExamList> findByExamId(Long examId);

    @Query("SELECT qel FROM QuestionExamList qel WHERE qel.examId = :examId AND qel.isDeleted = false")
    List<QuestionExamList> findByExamIdAndIsDeletedFalse(@Param("examId") Long examId);

    @Query("SELECT qel FROM QuestionExamList qel WHERE qel.examId = :examId AND qel.questionId = :questionId AND qel.isDeleted = false")
    QuestionExamList findByExamIdAndQuestionIdAndIsDeletedFalse(
            @Param("examId") Long examId,
            @Param("questionId") Long questionId
    );
    void deleteByExamId(Long examId);
    List<QuestionExamList> findByQuestionId(Long questionId);
}
