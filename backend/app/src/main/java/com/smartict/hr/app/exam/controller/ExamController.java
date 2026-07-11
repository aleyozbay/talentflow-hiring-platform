package com.smartict.hr.app.exam.controller;

import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.exam.dto.ExamAddQuestionRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateResponseDTO;
import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.app.exam.service.ExamService;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exam")
public class ExamController extends BaseController<ExamCreateRequestDTO, ExamCreateResponseDTO> {

    private final ExamService examService;

    public ExamController(ExamService service, ExamService examService) {
        super(service);
        this.examService = examService;
    }

    // Verilen sınav ID’siyle ilişkin sınavı ve bu sınava bağlı soruları, cevapları ile birlikte okur
    @Override
    @GetMapping("/readQueWithExam/{id}")
    public ExamCreateResponseDTO read(@PathVariable Long id) {
        return examService.readQuestionExamId(id);

    }

    // Sınavı ve bağlı soruları siler, bu esnada hard-delete yapar
    @Override
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        try {
            examService.questionExamDeleteByExamId(id);
            service.delete(id);
            return ResponseEntity.ok("Exam was successfully deleted");
        }
        catch (RuntimeException exception){
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    // Id'si verilen ilgili sınava istenen soruları liste olarak ekler
    @PostMapping("/addQuestions/{id}")
    public List<Long> createQuestionExam(@PathVariable Long id, @RequestBody ExamAddQuestionRequestDTO request) {
        return examService.addQuestions(id, request);
    }

    // Belirli adayın ilgili sınavdan aldığı puanı hesaplayıp döndürür
    @GetMapping("/evaluate-candidate/{examId}/{candidateId}")
    public int evaluateCandidate(@PathVariable Long candidateId, @PathVariable Long examId) {
        return examService.CandidateExam(candidateId, examId);
    }

    // Sınava kayıtlı adayları döndürür
    @GetMapping("/getCandidates/{id}")
    public List<CandidateResponseDTO> findCandidatesAssignedToExam(@PathVariable Long id) {
        return examService.findCandidatesAssignedToExam(id);
    }

    // Sınavın sonunda sınavı yapıldı olarak işaretler
    @PostMapping("/submit/{candidateId}/{examId}")
    public boolean submit(@PathVariable Long candidateId, @PathVariable Long examId) {
        return examService.submit(candidateId, examId);
    }

    // Admin, Personel veya Teknik Sorumlu tarafında, bitmiş sınav için adayın ilgili sınavındaki sorular,şıklarıyla ve adayın seçtiği cevaplarla birlikte döner
    @GetMapping("/readQueWithRealAndSelectedAnswers/{examId}/{candidateId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_PERSONEL')")
    public ResponseEntity<Map<String, Object>> readQueWithRealAndSelectedAnswers(@PathVariable Long examId, @PathVariable Long candidateId) {
        Map<String, Object> result = examService.readQuestionWithRealAndSelectedAnswers(examId, candidateId);
        if (result == null || result.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(result);
    }

    // Belirli bir sınav-soru bağını siler
    @DeleteMapping("/deleteQuestionLink")
    public ResponseEntity<String> deleteQuestionLink(@RequestBody QuestionExamRequestDTO dto){
        return examService.deleteQuestionLink(dto);
    }

    @GetMapping("/deleteControl/{examId}")
    public boolean canExamBeDeleted(@PathVariable Long examId){
        return examService.canExamBeDeleted(examId);
    }

    @GetMapping("/readAllWithPagination")
    public ResponseEntity<Page<ExamCreateResponseDTO>> readWithPagination(
            @ModelAttribute PaginationRequestDTO paginationRequest,
            @ModelAttribute com.smartict.hr.app.exam.dto.ExamFilterDTO filterDTO,
            @RequestParam(value = "totalQuestions", required = false) Integer totalQuestions) {
        if (filterDTO == null) {
            filterDTO = new com.smartict.hr.app.exam.dto.ExamFilterDTO();
        }
        if (totalQuestions != null) {
            filterDTO.setQuestionCount(totalQuestions);
        }
        Page<ExamCreateResponseDTO> page = examService.findAll(filterDTO, paginationRequest);
        // totalQuestions ve totalScore alanlarını her response için setle
        page.forEach(dto -> {
            if (dto.getId() != null) {
                ExamCreateResponseDTO fullExam = examService.readQuestionExamId(dto.getId());
                dto.setTotalQuestions(fullExam.getTotalQuestions());
                // totalScore null ise, exam entity'den veya sorulardan hesapla
                if (fullExam.getTotalScore() != null) {
                    dto.setTotalScore(fullExam.getTotalScore());
                } else {
                    // Sınavın sorularının toplam puanını hesapla
                    Integer calculatedScore = examService.calculateTotalScore(dto.getId());
                    dto.setTotalScore(calculatedScore);
                }
                dto.setQuestions(null);
            }
        });
        return ResponseEntity.ok(page);
    }

    // Adayın sınav durumunu getirir (başlangıç saati, kaydedilmiş cevaplar)
    @GetMapping("/state/{examId}/{candidateId}")
    public ResponseEntity<Map<String, Object>> getExamState(
            @PathVariable Long examId,
            @PathVariable Long candidateId) {
        Map<String, Object> state = examService.getExamState(candidateId, examId);
        return ResponseEntity.ok(state);
    }

}
