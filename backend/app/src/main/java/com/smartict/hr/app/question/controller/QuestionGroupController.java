package com.smartict.hr.app.question.controller;

import com.smartict.hr.app.question.dto.QuestionGroupRequestDTO;
import com.smartict.hr.app.question.dto.QuestionGroupResponseDTO;
import com.smartict.hr.app.question.service.QuestionGroupServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;



@RestController
@RequestMapping("/api/question-group")
public class QuestionGroupController  extends BaseController<QuestionGroupRequestDTO, QuestionGroupResponseDTO> {
    public QuestionGroupController(QuestionGroupServiceImpl service) {
        super(service);
    }
    @GetMapping("/deleteControl/{id}")
    public boolean deleteControl(@PathVariable Long id) {
        return ((QuestionGroupServiceImpl) service).deleteControl(id);
    }
}