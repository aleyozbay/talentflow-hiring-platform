package com.smartict.hr.app.evaluation.controller;


import com.smartict.hr.app.evaluation.dto.EvaluationItemResultResponse;
import com.smartict.hr.app.evaluation.dto.EvaluationRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationResponse;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultResponse;
import com.smartict.hr.app.evaluation.service.EvaluationServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluation")
public class EvaluationController extends BaseController<EvaluationRequest, EvaluationResponse> {

    private final EvaluationServiceImpl evaluationService;
    public EvaluationController(EvaluationServiceImpl service, EvaluationServiceImpl evaluationService) {
        super(service);
        this.evaluationService = evaluationService;
    }
    // Belirli bir değerlendirmenin skor hesaplama işlemi
    @GetMapping("/CalculateScore/{id}")
    public ScoreEvaluationResultResponse CalcScoreEvaluationResult(@PathVariable Long id) {
        return evaluationService.CalcScoreEvaluationResult(id);
    }
    // Aday ID'sine göre değerlendirme sonuçlarını getirme
    @GetMapping("/getResultsByCandidateId/{id}")
    public List<EvaluationItemResultResponse> getResultsByCandidateId(@PathVariable Long id) {
        return evaluationService.getResultsByCandidateId(id);
    }


}

