package com.smartict.hr.app.exam.repository;

import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamRepository extends BaseRepository<Exam> {
    @Override
    @Query("SELECT e FROM #{#entityName} e WHERE e.isDeleted = false ORDER BY e.id DESC")
    List<Exam> findAllByIsDeletedFalse();
    long countByIsDeletedFalse();
    boolean existsByNameIgnoreCase(String name);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("UPDATE Exam e SET e.totalScore = :totalScore WHERE e.id = :examId")
    int updateTotalScoreById(@Param("examId") Long examId, @Param("totalScore") Integer totalScore);


}





