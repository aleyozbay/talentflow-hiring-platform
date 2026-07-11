package com.smartict.hr.app.answer.controller;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.service.AnswerServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/answer")
public class AnswerController extends BaseController <AnswerRequestDTO, AnswerResponseDTO>{
    
    private final AnswerServiceImpl answerService;

    // AnswerServiceImpl' nin nesnesini alıp controller'a enjekte eder
    public AnswerController(AnswerServiceImpl answerService) {
        super(answerService);
        this.answerService = answerService;
    }

}

