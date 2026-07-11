package com.smartict.hr.app.question.controller;


import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.service.QuestionService;
import com.smartict.hr.app.question.service.QuestionServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/question")
public class QuestionController extends BaseController<QuestionRequestDTO, QuestionResponseDTO> {

    private final QuestionServiceImpl questionService;

    public QuestionController(QuestionServiceImpl questionService) {
        super(questionService);
        this.questionService = questionService;
    }

    // Soruyu soft delete yapar (is_deleted = true)
    @DeleteMapping("/{id}/delete")
    public ResponseEntity<String> softDeleteQuestion(@PathVariable Long id) {
        boolean success = questionService.softDelete(id);
        return success
                ? ResponseEntity.ok("Question with id " + id + " soft-deleted")
                : ResponseEntity.badRequest().body("Question with id " + id + " not found or already deleted");
    }

    // Yeni bir soru oluşturur - examId opsiyonel olacak şekilde
    @Override
    @PostMapping("/create")
    public QuestionResponseDTO create(@RequestBody QuestionRequestDTO requestDTO) {
        QuestionResponseDTO created = questionService.createQue(requestDTO);
        return created;
    }

    // Tüm soruları listeler
    @GetMapping("/readquestions")
    public List<QuestionResponseDTO> readAllQuestions() {
        return questionService.readAllQuestions();
    }

    // Verilen ID'ye göre tek bir soruyu getirir
    @GetMapping("/readquestionbyid/{id}")
    public ResponseEntity<QuestionResponseDTO> readQuestionById(@PathVariable Long id) {
        QuestionResponseDTO responseDTO = questionService.readQuestionById(id);
        return ResponseEntity.ok(responseDTO);
    }

    // Soruyu ve bağlı cevaplarını tek istekte oluşturur
    @PostMapping("/createWithAnswers")
    public QuestionResponseDTO createQuestionWithAnswers(@RequestBody QuestionRequestDTO dto) {
        return questionService.createQuestionWithAnswers(dto);
    }

    //Soruyu kalıcı olarak siler (hard-delete)
    @DeleteMapping("/deleteQuestion/{id}")
    public ResponseEntity<String> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok("Entity hard-deleted");
    }

    // Birden çok soru ve cevaplarını toplu olarak oluşturur
    @PostMapping("/createWithAnswers/bulk")
    public List<QuestionResponseDTO> createQuestionWithAnswers(@RequestBody List<QuestionRequestDTO> dtos) {
        return questionService.createQuestionWithAnswers(dtos);
    }

    @Override
    @PutMapping("/update")
    public QuestionResponseDTO update(@RequestBody QuestionRequestDTO dto) {
        return questionService.update(dto);
    }

    @GetMapping("/deleteControl/{questionId}")
    public boolean canQuestionBeDeleted(@PathVariable Long questionId){
        return questionService.canQuestionBeDeleted(questionId);
    }

    @GetMapping("/readAllWithPagination")
    public ResponseEntity<Page<QuestionResponseDTO>> readWithPagination(
            @ModelAttribute PaginationRequestDTO paginationRequest,
            @ModelAttribute com.smartict.hr.app.question.dto.QuestionFilterDTO filterDTO) {
        if (filterDTO == null) {
            filterDTO = new com.smartict.hr.app.question.dto.QuestionFilterDTO();
        }
        return ResponseEntity.ok(questionService.findAll(filterDTO, paginationRequest));
    }

}