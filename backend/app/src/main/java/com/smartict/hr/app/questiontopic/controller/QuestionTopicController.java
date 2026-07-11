package com.smartict.hr.app.questiontopic.controller;

import com.smartict.hr.app.questiontopic.dto.QuestionTopicRequestDTO;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicResponseDTO;
import com.smartict.hr.app.questiontopic.service.QuestionTopicServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/questionTopic")
public class QuestionTopicController extends BaseController<QuestionTopicRequestDTO, QuestionTopicResponseDTO> {
    private final QuestionTopicServiceImpl questionTopicService;

    // QuestionTopicServiceImpl nesnesini controller'a enjekte eder
    public QuestionTopicController(QuestionTopicServiceImpl questionTopicService) {
        super(questionTopicService);
        this.questionTopicService = questionTopicService;
    }
}
