package com.smartict.hr.app.examAssign.controller;

import com.smartict.hr.app.examAssign.dto.ExamAssignFilterDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignRequestDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.service.ExamAssignService;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/examAssignment")
public class ExamAssignController extends BaseController<ExamAssignRequestDTO, ExamAssignResponseDTO> {

    private final ExamAssignService examAssignService;

    public ExamAssignController(BaseService<ExamAssignRequestDTO, ExamAssignResponseDTO> service, ExamAssignService examAssignService) {
        super(service);
        this.examAssignService = examAssignService;
    }

    //*Belirli examId'yi içeren ExamAssign entitylerini döndürür
    @GetMapping("/exam/{examId}")
    public ResponseEntity<List<ExamAssignResponseDTO>> getByExam(@RequestParam Long examId) {
        return ResponseEntity.ok(examAssignService.getAssignmentsByExamId(examId));
    }

    // Belirli candidateId'yi içeren ExamAssign entitylerini döndürür (pagination ve filtreli)
    @GetMapping("/candidate/{candidateId}")
    public ResponseEntity<Page<ExamAssignResponseDTO>> getByCandidate(
            @PathVariable Long candidateId,
            @ModelAttribute PaginationRequestDTO paginationRequest,
            @ModelAttribute ExamAssignFilterDTO filterDTO
    ) {
        return ResponseEntity.ok(examAssignService.getAssignmentsByCandidateId(candidateId, filterDTO, paginationRequest));
    }

    //*Exam ile Candidate arasındaki ilişkiyi oluşturur
    @PostMapping("/assign")
    public ResponseEntity<ExamAssignResponseDTO> assignExam(@RequestBody ExamAssignRequestDTO dto) {
        return ResponseEntity.ok(examAssignService.create(dto));
    }

    //Adayın verdiği cevapları kaydeder
    @PostMapping("/userAnswers")
    public ExamAssignResponseDTO assignAnswersToExam(@RequestParam Long assignId, @RequestBody List<Long> answerIds) {
        return examAssignService.assignAnswersToExam(assignId, answerIds);
    }

    //Belirli bir adaydan belirli bir sınav atamasını kaldırır
    @DeleteMapping("/candidate/{candidateId}/exam/{examId}")
    public ResponseEntity<Void> unassignExamFromCandidate(
            @PathVariable Long candidateId,
            @PathVariable Long examId) {

        examAssignService.removeAssignment(candidateId, examId);
        return ResponseEntity.noContent().build();
    }

    // ExamAssign silinebilir mi kontrolü
    @GetMapping("/deleteControl/{id}")
    public ResponseEntity<Boolean> deleteControl(@PathVariable Long id) {
        boolean result = examAssignService.deleteControl(id);
        return ResponseEntity.ok(result);
    }

    // Sınav-aday atamasını ekler, sınavın toplam puanı 100 ise true, değilse false döner (body ile)
    @PostMapping("/assign/ifValid")
    public ResponseEntity<Boolean> assignExamIfValidBody(@RequestBody ExamAssignRequestDTO dto) {
        if (dto.getExamId() == null || dto.getCandidateId() == null) {
            return ResponseEntity.badRequest().body(false);
        }
        boolean result = examAssignService.createExamAssignIfValid(dto);
        return ResponseEntity.ok(result);
    }

    // Sadece id'si verilen sınavın toplam puanı 100 mü kontrolü
    @PostMapping("/assign/ifValid/{examId}")
    public ResponseEntity<Boolean> checkExamTotalScore(@PathVariable Long examId) {
        if (examId == null) {
            return ResponseEntity.badRequest().body(false);
        }
        boolean result = examAssignService.assignControl(examId);
        return ResponseEntity.ok(result);
    }
}

