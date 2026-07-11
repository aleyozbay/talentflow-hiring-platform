package com.smartict.hr.app.candidateAnswer.controller;

import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerRequest;
import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerResponse;
import com.smartict.hr.app.candidateAnswer.service.CandidateAnswerServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/candidate-answer")
public class CandidateAnswerController
        extends BaseController<CandidateAnswerRequest, CandidateAnswerResponse> {

    public CandidateAnswerController(CandidateAnswerServiceImpl service) {
        super(service);
    }
}
