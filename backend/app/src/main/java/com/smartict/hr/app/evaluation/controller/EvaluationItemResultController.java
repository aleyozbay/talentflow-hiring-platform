package com.smartict.hr.app.evaluation.controller;

import com.smartict.hr.app.evaluation.dto.CandidateItemResultResponseDTO;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResultResponse;
import com.smartict.hr.app.evaluation.service.EvaluationItemResultServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluation-item-result")
public class EvaluationItemResultController
        extends BaseController<EvaluationItemResultRequest, EvaluationItemResultResponse> {

    private final EvaluationItemResultServiceImpl evaluationItemResultService;

    public EvaluationItemResultController(EvaluationItemResultServiceImpl service) {
        super(service);
        this.evaluationItemResultService = service;
    }

    // Personel ID'ye göre evaluation item sonuçlarını getirir
    @GetMapping("/personnel/{personnelId}")
    public ResponseEntity<List<EvaluationItemResultResponse>> getEvaluationItemsByPersonnelId(@PathVariable Long personnelId) {
        List<EvaluationItemResultResponse> results = evaluationItemResultService.findByPersonnelId(personnelId);
        return ResponseEntity.ok(results);
    }

    // Aday sayfasında değerlendirmeler için sadece ihtiyaç duyulan evaluationItemResult bilgilerini döndürür.
    @GetMapping("/candidateResults/{id}")
    public List<CandidateItemResultResponseDTO> getCandidateEvaluationItemResultInfo(@PathVariable Long id) {
        return evaluationItemResultService.candidateEvaluationItems(id, null, null);
    }

    // Aday sayfasında değerlendirmeler için sadece ihtiyaç duyulan evaluationItemResult bilgilerini döndürür.
    // 2 parametre alarak pathe gidiyor
    @GetMapping("/candidateResults/{candidateId}/{meetingId}")
    public List<CandidateItemResultResponseDTO> getCandidateEvaluationItemResultInfo(
            @PathVariable Long candidateId,
            @PathVariable Long meetingId) {
        return evaluationItemResultService.candidateEvaluationItems(candidateId, meetingId, null);
    }

    // Aday sayfasında değerlendirmeler için sadece ihtiyaç duyulan evaluationItemResult bilgilerini döndürür.
    // 3 parametre alacak şekilde güncellendi
    @GetMapping("/candidateResults/{candidateId}/{meetingId}/{userId}")
    public List<CandidateItemResultResponseDTO> getCandidateEvaluationItemResultInfo(
            @PathVariable Long candidateId,
            @PathVariable Long meetingId,
            @PathVariable Long userId) {
        return evaluationItemResultService.candidateEvaluationItems(candidateId, meetingId, userId);
    }

    // Admin yetkisi ile adayın tüm değerlendirme sonuçlarını döndürür
    @GetMapping("/resultsCandidate/{candidateId}")
    public ResponseEntity<List<EvaluationItemResultResponse>> getResultsForCandidate(@PathVariable Long candidateId) {
        List<EvaluationItemResultResponse> results = evaluationItemResultService.candidateResultByAdmin(candidateId);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/candidate/{candidateId}/ids")
    public ResponseEntity<List<Long>> getItemResultIdsByCandidateId(@PathVariable Long candidateId) {
        List<Long> resultIds = evaluationItemResultService.getEvaluationItemResultIdsByCandidateId(candidateId);
        return ResponseEntity.ok(resultIds);
    }

    @GetMapping("candidate/getByMeetingId/{meetingId}")
    public ResponseEntity<List<EvaluationItemResultResponse>> getEvaluationItemResultByMeetingId(@PathVariable Long meetingId) {
        return evaluationItemResultService.getByMeetingId(meetingId);
    }

    @PutMapping("/updateResult")
    public ResponseEntity<EvaluationItemResultResponse> updateResult(@RequestBody EvaluationItemResultRequest request) {
        EvaluationItemResultResponse response = evaluationItemResultService.updateResult(request);
        return ResponseEntity.ok(response);
    }


    @GetMapping("/readAllWithPaginations/{userId}")
    public ResponseEntity<?> readAllWithPagination(
            @PathVariable Long userId,
            @ModelAttribute com.smartict.hr.app.evaluation.dto.EvaluationItemResultFilterDTO filterDTO,
            @ModelAttribute com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest) {
        return ResponseEntity.ok(evaluationItemResultService.findAllWithPagination(userId, filterDTO, paginationRequest));
    }

    @GetMapping("/read/{id}")
    @Override
    public EvaluationItemResultResponse read(@PathVariable Long id) {
        return evaluationItemResultService.readWithDetails(id);
    }
}