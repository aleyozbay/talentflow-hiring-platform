package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.evaluation.dto.*;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluation.mapper.EvaluationMapper;
import com.smartict.hr.app.evaluation.repository.EvaluationRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;


@Service("evaluation")
public class EvaluationServiceImpl extends BaseServiceImpl<Evaluation, EvaluationRequest, EvaluationResponse> {

    private final ScoreEvaluationResultServiceImpl scoreEvaluationResultService;
    private final EvaluationItemServiceImpl evaluationItemService;
    private final EvaluationItemResultServiceImpl evaluationItemResultService;
    private final EvaluationRepository evaluationRepository;
    public EvaluationServiceImpl(EvaluationRepository repository, ScoreEvaluationResultServiceImpl scoreEvaluationResultService, EvaluationItemServiceImpl evaluationItemService, EvaluationItemResultServiceImpl evaluationItemResultService, EvaluationRepository evaluationRepository) {
        super(repository, EvaluationMapper.INSTANCE);
        this.scoreEvaluationResultService = scoreEvaluationResultService;
        this.evaluationItemService = evaluationItemService;
        this.evaluationItemResultService = evaluationItemResultService;
        this.evaluationRepository = evaluationRepository;
    }
    // ID ile evaluation bul
    public Evaluation findById(Long id) {
        return evaluationRepository.findById(id)  .orElseThrow(() ->
                new EntityNotFoundException("Evaluation not found: " + id));
    }
    // Belirli evaluation ID'si için item sonuçlarının toplam skorunu hesapla
    public int sumItemResultsScoreByEvaluationId(Long evaluationId) {
        findById(evaluationId);
        List<EvaluationItemResult> results = evaluationItemResultService.findByEvaluationId(evaluationId);
        int sum = 0;
        for (EvaluationItemResult result : results) {
            if (result.getResult() != null) {
                sum += result.getResult();
            }
        }
        return sum;
    }
    // Evaluation için toplam skoru hesapla ve ScoreEvaluationResult oluştur
    @Transactional
    public ScoreEvaluationResultResponse CalcScoreEvaluationResult(Long evaluationId) {
        findById(evaluationId);

        List<EvaluationItemResult> results =
                evaluationItemResultService.findByEvaluationId(evaluationId);

        Long candidateId = null;
        Long personnelId = null;


        var first = results.get(0);
        candidateId = first.getCandidate().getId();
        personnelId = first.getPersonnel().getId();


        int totalScore = sumItemResultsScoreByEvaluationId(evaluationId);

        ScoreEvaluationResultRequest request = new ScoreEvaluationResultRequest();
        request.setEvaluationId(evaluationId);
        request.setCandidateId(candidateId);
        request.setPersonnelId(personnelId);
        request.setScore(totalScore);

        return scoreEvaluationResultService.create(request);
    }

    // Tüm evaluation sayısını döndür
    public int readAllCount(){
        return evaluationRepository.findAll().size();
    }
    public List<Evaluation> readAll() {
        List<Evaluation> evaluations = evaluationRepository.findAll();
        return evaluations;
    }
    // Candidate ID'ye göre evaluation item sonuçlarını getir
    public List<EvaluationItemResultResponse> getResultsByCandidateId(@PathVariable Long id) {
        List<EvaluationItemResultResponse> results = evaluationItemResultService.findByCandidateId(id);
        for(EvaluationItemResultResponse result : results){
            result.setMaxScore(evaluationItemService.findById(result.getEvaluationItemId()).getMaxScore());
            result.setEvaluationTitle(evaluationItemService.findById(result.getEvaluationItemId()).getTitle());
        }
        return results;
    }

    // Deletes the evaluation belonging to that Candidate
    @Transactional
    public void deleteAllByCandidateId(Long id){
        // Alongside deleting the Evaluation we need to delete the EvaluationItemResults and ScoreEvaluationItems
        Evaluation toBeDeleted = evaluationRepository.findByCandidateId(id);
        if (toBeDeleted == null) return;

        evaluationItemResultService.deleteByEvaluationId(toBeDeleted.getId());
        scoreEvaluationResultService.deleteByEvaluationId(toBeDeleted.getId());
        evaluationRepository.delete(toBeDeleted);

    }

}
