package com.smartict.hr.app.application.controller;

import com.smartict.hr.app.application.dto.*;
import com.smartict.hr.app.application.service.ApplicationServiceImpl;
import com.smartict.hr.app.security.service.AuthService;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/application")
public class ApplicationController extends BaseController<ApplicationRequestDTO, ApplicationResponseDTO> {

    private final ApplicationServiceImpl applicationService;
    private final AuthService authService;

    public ApplicationController(ApplicationServiceImpl service, ApplicationServiceImpl applicationService, AuthService authService) {
        super(service);
        this.applicationService = applicationService;
        this.authService = authService;
    }

    @Override
    public ApplicationResponseDTO create(@RequestBody ApplicationRequestDTO entity) {
        return service.create(entity);
    }

    @PutMapping("/update")
    public ApplicationResponseDTO update(@RequestBody ApplicationRequestDTO dto) {
        return applicationService.update(dto);
    }

    //Application'ın Status'unu değiştirir
    @PostMapping("/setApplicationStatus")
    public void setApplicationStatus(ApplicationUpdateDTO request) {
        applicationService.setApplicationStatus(request.getStatus(),request.getApplicationId());
    }

    //Application'a kayıtlı candidate ekler
    @PostMapping("/addCandidate")
    public ApplicationAddCandidateResponseDTO addCandidateToApplication(@RequestBody ApplicationAddCandidateRequestDTO request) {
        return applicationService.addCandidateToApplication(request);
    }

    //Application'ı ve Application'a kayıtlı adayları döndürür
    @GetMapping("/readWithCandidates/{id}")
    public ApplicationReadByIdResponseDTO readApplication(@PathVariable Long id) {
        return applicationService.readWithCandidates(id);
    }

    //Application'ın sadece Title ve Id'sini döndürür (frontend için gerekli)
    @GetMapping("/readAllTitleAndId")
    public List<ApplicationTitleAndIdResponseDTO> readAllTitleAndId() {
        return applicationService.getAllApplicationIdAndTitle();
    }

    //Application'a dair her şeyi döndürür
    @GetMapping("/readAllWithPaginations")
    public org.springframework.http.ResponseEntity<org.springframework.data.domain.Page<ApplicationResponseDTO>> readAllWithPagination(
            @ModelAttribute com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest,
            @ModelAttribute com.smartict.hr.app.application.dto.ApplicationFilterDTO filterDTO) {
        if (filterDTO == null) {
            filterDTO = new com.smartict.hr.app.application.dto.ApplicationFilterDTO();
        }
        return org.springframework.http.ResponseEntity.ok(applicationService.findAll(filterDTO, paginationRequest));
    }

    // Application silinebilir mi kontrolü
    @GetMapping("/deleteControl/{id}")
    public org.springframework.http.ResponseEntity<Boolean> deleteControl(@PathVariable Long id) {
        boolean result = applicationService.deleteControl(id);
        return org.springframework.http.ResponseEntity.ok(result);
    }
}
