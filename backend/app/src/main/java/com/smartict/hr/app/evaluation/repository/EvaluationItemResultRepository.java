package com.smartict.hr.app.evaluation.repository;

import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;


@Repository
public interface EvaluationItemResultRepository extends BaseRepository<EvaluationItemResult> {
    List<EvaluationItemResult> findByEvaluationItemIdAndEvaluationId(Long evaluationItemId, Long evaluationId);
    List<EvaluationItemResult> findByEvaluationId(long evaluationId);
    List<EvaluationItemResult> findByEvaluationItemId(long evaluationItemId);
    List<EvaluationItemResult> findByPersonnelId(Long personnelId);
    List<EvaluationItemResult> findByCandidateId(Long candidateId);
    List<EvaluationItemResult> findByMeetingId(Long meetingId);
    List<EvaluationItemResult> findByCandidateIdAndMeetingId(Long candidateId, Long meetingId);
    long countByCandidateId(Long candidateId);
    long countByPersonnel_Id(Long personnelId);

    @Query("""
    select count(distinct eir.evaluation.id)
    from EvaluationItemResult eir
    where eir.personnel.id = :personnelId
""")
    long countDistinctEvaluationsByPersonnel(Long personnelId);
    void deleteByEvaluationId(Long id);
}
