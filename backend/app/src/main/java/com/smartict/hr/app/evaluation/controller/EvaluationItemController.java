package com.smartict.hr.app.evaluation.controller;

import com.smartict.hr.app.evaluation.dto.EvaluationItemRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluation.service.EvaluationItemServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluation-item")
public class EvaluationItemController extends BaseController<EvaluationItemRequest, EvaluationItemResponse> {

    private final EvaluationItemServiceImpl evaluationItemService;
    public EvaluationItemController(EvaluationItemServiceImpl service, EvaluationItemServiceImpl evaluationItemService) {
        super(service);
        this.evaluationItemService = evaluationItemService;
    }

    // Tüm evaluation item kayıtlarını listeleme
    @GetMapping("/readAllItems")
    public ResponseEntity<List<EvaluationItemResponse>> readAll() {
        List<EvaluationItemResponse> evaluationItemResponses = evaluationItemService.readAll();
        return ResponseEntity.ok(evaluationItemResponses);
    }
    // Evaluation item güncelleme işlemi
    @PutMapping("/updateItem")
    public ResponseEntity<EvaluationItemResponse> updateEvaluationItem(@RequestBody EvaluationItemRequest request) {
        if (request.getId() == null) {
            return ResponseEntity.badRequest().build();
        }
        try {
            EvaluationItemResponse response = evaluationItemService.updateWithGroups(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/deleteControl/{itemId}")
    public boolean deleteControl(@PathVariable Long itemId) {
        return evaluationItemService.deleteControl(itemId);
    }

    @Override
    @GetMapping("/read/{itemId}")
    public EvaluationItemResponse read(@PathVariable Long itemId) {
        return evaluationItemService.read(itemId);
    }

    @GetMapping("/readAllWithPaginations")
    public ResponseEntity<?> readAllWithPagination(
            @ModelAttribute com.smartict.hr.base.dto.PaginationRequestDTO paginationRequest,
            @ModelAttribute com.smartict.hr.app.evaluation.dto.EvaluationItemFilterDTO filterDTO) {
        if (filterDTO == null) {
            filterDTO = new com.smartict.hr.app.evaluation.dto.EvaluationItemFilterDTO();
        }
        return ResponseEntity.ok(evaluationItemService.findAll(filterDTO, paginationRequest));
    }

}
