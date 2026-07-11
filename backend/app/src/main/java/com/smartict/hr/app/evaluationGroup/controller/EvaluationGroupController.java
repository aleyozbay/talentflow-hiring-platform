package com.smartict.hr.app.evaluationGroup.controller;

import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupResponseDTO;
import com.smartict.hr.app.evaluationGroup.service.EvaluationGroupServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/evaluation-group")
public class EvaluationGroupController extends BaseController<EvaluationGroupRequestDTO, EvaluationGroupResponseDTO> {

    private final EvaluationGroupServiceImpl evaluationGroupService;

    public EvaluationGroupController(EvaluationGroupServiceImpl evaluationGroupService) {
        super(evaluationGroupService);
        this.evaluationGroupService = evaluationGroupService;
    }
    // Grup ID ve personel ID ile ilişkili evaluation itemları getir
    @GetMapping("/readItemsById/{groupId}/candidate/{candidateId}/personnel/{personnelId}")
    public ResponseEntity<List<EvaluationItemResponse>> readUnassignedItemsByGroup(
            @PathVariable Long groupId,
            @PathVariable Long candidateId,
            @PathVariable Long personnelId) {
        List<EvaluationItemResponse> evaluationItemResponses = evaluationGroupService.readUnassignedEvaItemByGroupId(groupId, candidateId, personnelId);
        return ResponseEntity.ok(evaluationItemResponses);
    }

    @DeleteMapping("/deleteAll")
    public ResponseEntity<?> deleteAll(@RequestBody List<Long> ids) {
        evaluationGroupService.deleteAllByIds(ids);
        return ResponseEntity.ok("Seçili EvaluationGroup kayıtları silindi.");
    }

    @GetMapping("/deleteControl/{itemId}")
    public boolean deleteControl(@PathVariable Long itemId) {
        return evaluationGroupService.deleteControl(itemId);
    }
}