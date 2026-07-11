package com.smartict.hr.app.candidate.controller;

import com.smartict.hr.app.candidate.dto.*;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.security.dto.KvkkConsentRequestDTO;
import com.smartict.hr.app.security.service.ConsentService;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.common.constant.enums.EnumRole;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/candidate")
public class CandidateController extends BaseController<CandidateRequestDTO, CandidateResponseDTO> {
    private final CandidateServiceImpl candidateService;
    private final ConsentService consentService;

    public CandidateController(CandidateServiceImpl candidateService, ConsentService consentService) {
        super(candidateService);
        this.candidateService = candidateService;
        this.consentService = consentService;
    }



    /* assignUser fonksiyonu bir aday'a user rolü atamamızı sağlıyor.
     * Sisteme giriş yapabilmesi için user olması gerektiğinden bu fonksiyon ile
     * kişiye user rolü atıyoruz. CandidateId göndermek yeterli.
     * Ardından random generated firstname.lastnameXXXX şeklinde bir username
     * oluşuyor. 6 haneli rastgele bir şifre belirleniyor.*/


    //Otomatik olarak candidate'ın username ve passwordunu oluşturur
    @PostMapping("/assignUser")
    public void assignUser(@RequestBody Long id) {
        candidateService.assignUser(id);
    }

    //Candidate oluşturma metodu
    @PostMapping("/createCandidate")
    public ResponseEntity<CandidateResponseDTO> createCandidate(@RequestBody CandidateRequestDTO request) {
        CandidateResponseDTO response = candidateService.create(request);
        return ResponseEntity.ok(response);
    }

    //Candidate güncelleme metodu
    @PutMapping("/updateProfile/{userId}")
    public Candidate updateProfile(@PathVariable Long userId, @RequestBody CandidateUpdateDTO candidateUpdateDTO) {
        return candidateService.updateProfile(userId,candidateUpdateDTO);
    }

    @PutMapping("/updateCandidate/{candidateId}")
    public ResponseEntity<CandidateApplicationResponseDTO> updateCandidateApplication(
            @PathVariable Long candidateId,
            @RequestBody CandidateApplicationRequestDTO request) {

        return ResponseEntity.ok(
                candidateService.updateCandidateApplication(candidateId, request)
        );
    }


    //Candidate şifre değiştirme metodu
    @PutMapping("/change-password/{candidateId}")
    public ResponseEntity<ChangePasswordResponseDTO> changePassword(
            @PathVariable Long candidateId,
            @RequestBody /*@Valid*/ ChangePasswordRequestDTO request) { // @Valid'i şimdilik yorumlu bırakıyoruz!

        ChangePasswordResponseDTO response = candidateService.changePassword(candidateId, request);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    // HR tarafından adayın şifresini sıfırlamak için kullanılır
    @PutMapping("/reset-password/{candidateId}")
    public ResponseEntity<ChangePasswordResponseDTO> resetPassword(
            @PathVariable Long candidateId,
            @RequestBody ResetPasswordRequestDTO request) {

        ChangePasswordResponseDTO response =
                candidateService.resetPassword(candidateId, request);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    //Candidate kvkk onayladıktan sonra gerekli alanı true'ya çevirir
    @PostMapping("/kvkk-accept")
    public ResponseEntity<?> acceptKvkk(@RequestBody KvkkConsentRequestDTO body,
                                        HttpServletRequest httpReq) {
        if (!body.isAccepted()) {
            return ResponseEntity.badRequest().body("accepted must be true");
        }
        return consentService.acceptKvkkWithPassword(body.getUsername(), body.getPassword(), httpReq);
    }

    @GetMapping("/getMenuItemCounts/{candidateId}")
    public CandidateMenuItemCountResponseDTO getMenuItemCounts(@PathVariable Long candidateId) {
        return candidateService.returnCountOfMenuItems(candidateId);
    }

    @GetMapping("/readAllWithPagination")
    public ResponseEntity<Page<CandidateResponseDTO>> readWithPagination(
            @ModelAttribute PaginationRequestDTO paginationRequest,
            @ModelAttribute CandidateFilterDTO filterDTO) {
        if (filterDTO == null) {
            filterDTO = new CandidateFilterDTO();
        }
        return ResponseEntity.ok(candidateService.findAll(filterDTO, paginationRequest));
    }

    @GetMapping ("/acceptCandidate/{candidateId}")
   // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> acceptCandidate(@PathVariable Long candidateId) {
        CandidateResponseDTO response = candidateService.acceptCandidate(candidateId);
        if(response == null) {
            return ResponseEntity.badRequest().body("Candidate not found or already accepted.");
        }
        else{
            return ResponseEntity.ok(response);
        }
    }

    @GetMapping("/rejectCandidate/{candidateId}")
    public ResponseEntity<?> rejectCandidate(@PathVariable Long candidateId) {
        CandidateResponseDTO response = candidateService.rejectCandidate(candidateId);
        if(response == null) {
            return ResponseEntity.badRequest().body("Candidate not found or already rejected.");
        }
        else{
            return ResponseEntity.ok(response);
        }
    }
}