package com.smartict.hr.app.question.controller;

import com.smartict.hr.app.question.dto.LabelRequestDTO;
import com.smartict.hr.app.question.dto.LabelResponseDTO;
import com.smartict.hr.app.question.service.LabelServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/labels")
public class LabelController extends BaseController<LabelRequestDTO, LabelResponseDTO> {
    public LabelController(LabelServiceImpl labelService) {
        super(labelService);
    }
    @GetMapping("/deleteControl/{id}")
    public boolean deleteControl(@PathVariable Long id) {
        return ((LabelServiceImpl) service).deleteControl(id);
    }
}