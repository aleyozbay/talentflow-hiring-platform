package com.smartict.hr.app.evaluation.service;

import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultRequest;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.ScoreEvaluationResult;
import com.smartict.hr.app.evaluation.mapper.ScoreEvaluationResultMapper;
import com.smartict.hr.app.evaluation.repository.ScoreEvaluationResultRepository;
import com.smartict.hr.app.personnel.service.PersonnelServiceImpl;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service("scoreevaluationresult")
public class ScoreEvaluationResultServiceImpl
        extends BaseServiceImpl<ScoreEvaluationResult, ScoreEvaluationResultRequest, ScoreEvaluationResultResponse> {

    private final ScoreEvaluationResultRepository resultRepository;
    private final ScoreEvaluationResultMapper mapper;
    private final EvaluationServiceImpl  evaluationService;
    private final CandidateServiceImpl candidateService;
    private final PersonnelServiceImpl personnelService;

    public ScoreEvaluationResultServiceImpl(ScoreEvaluationResultRepository resultRepository,
                                            ScoreEvaluationResultMapper mapper,
                                            @Lazy EvaluationServiceImpl evaluationService,
                                            CandidateServiceImpl candidateService,
                                            PersonnelServiceImpl personnelService) {
        super(resultRepository, mapper);
        this.resultRepository = resultRepository;
        this.mapper = mapper;
        this.evaluationService = evaluationService;
        this.candidateService = candidateService;
        this.personnelService = personnelService;
    }
    // ScoreEvaluationResult oluşturma
    @Override
    @Transactional
    public ScoreEvaluationResultResponse create(ScoreEvaluationResultRequest request) {

        Evaluation evaluation = evaluationService.findById(request.getEvaluationId());

        var candidate = (request.getCandidateId() == null) ? null :
                candidateService.findById(request.getCandidateId());

        var personnel = (request.getPersonnelId() == null) ? null :
                personnelService.findById(request.getPersonnelId());

        ScoreEvaluationResult entity = mapper.toEntity(request);
        entity.setEvaluation(evaluation);
        entity.setCandidate(candidate);
        entity.setPersonnel(personnel);

        ScoreEvaluationResult saved = resultRepository.save(entity);
        return mapper.toDto(saved);
    }
    // Evaluation ID'ye göre tüm ScoreEvaluationResult kayıtlarını getir
    public List<ScoreEvaluationResult> findByEvaluationId(Long evaluationId) {
        return resultRepository.findByEvaluationId(evaluationId);
    }

    public void deleteByEvaluationId(Long id){
        resultRepository.deleteByEvaluationId(id);
    }
}
