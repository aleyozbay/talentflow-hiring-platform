package com.smartict.hr.app.evaluation.controller;

import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultRequest;
import com.smartict.hr.app.evaluation.dto.ScoreEvaluationResultResponse;
import com.smartict.hr.app.evaluation.service.ScoreEvaluationResultServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/score-evaluation-result")
public class ScoreEvaluationResultController
        extends BaseController<ScoreEvaluationResultRequest, ScoreEvaluationResultResponse> {

    public ScoreEvaluationResultController(ScoreEvaluationResultServiceImpl service) {
        super(service);
    }

}
