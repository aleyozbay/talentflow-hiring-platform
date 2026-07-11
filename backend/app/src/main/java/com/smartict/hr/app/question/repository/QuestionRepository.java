package com.smartict.hr.app.question.repository;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuestionRepository extends BaseRepository<Question> {
    List<Question> findByQuestionGroupId(Long groupId);
    long countByIsDeletedFalse();
    //List<Question> findByExamIdAndIsDeletedFalse(Long examId);
    Optional<Question> findByIdAndIsDeletedFalse(Long id);

    @Query("SELECT q FROM Question q JOIN QuestionExamList qel ON q.id = qel.questionId WHERE qel.examId = :examId")
    List<Question> findByExamId(@Param("examId") Long examId);

    @Query("SELECT DISTINCT q FROM Question q JOIN q.labels l WHERE l.id = :labelId AND q.isDeleted = false")
    List<Question> findByLabelId(@Param("labelId") Long labelId);

}