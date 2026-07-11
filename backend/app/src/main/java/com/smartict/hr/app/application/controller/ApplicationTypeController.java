package com.smartict.hr.app.application.controller;

import com.smartict.hr.app.application.dto.ApplicationTypeRequestDTO;
import com.smartict.hr.app.application.dto.ApplicationTypeResponseDTO;
import com.smartict.hr.app.application.service.ApplicationTypeServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.base.service.BaseService;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/application-type")
public class ApplicationTypeController extends BaseController<ApplicationTypeRequestDTO, ApplicationTypeResponseDTO> {
    public ApplicationTypeController(ApplicationTypeServiceImpl service) {
        super(service);
    }
    @GetMapping("/deleteControl/{id}")
    public boolean deleteControl(@PathVariable Long id) {
        return ((ApplicationTypeServiceImpl) service).deleteControl(id);
    }

}