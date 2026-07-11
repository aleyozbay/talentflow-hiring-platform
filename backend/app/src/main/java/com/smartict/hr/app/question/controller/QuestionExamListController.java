package com.smartict.hr.app.question.controller;


import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.app.question.service.QuestionExamListServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/question-exam")
public class QuestionExamListController extends BaseController<QuestionExamRequestDTO, QuestionExamResponseDTO> {

    public QuestionExamListController(QuestionExamListServiceImpl service) {
        super(service);
    }

}
