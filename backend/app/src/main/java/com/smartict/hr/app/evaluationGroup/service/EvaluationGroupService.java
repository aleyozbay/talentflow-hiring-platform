package com.smartict.hr.app.evaluationGroup.service;

import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.base.service.BaseService;

import java.util.List;

public interface EvaluationGroupService extends BaseService<EvaluationGroupRequestDTO, EvaluationGroupResponseDTO> {
    EvaluationGroup findById(Long id);
    List<EvaluationItemResponse> readUnassignedEvaItemByGroupId(Long groupId, Long candidateId, Long personnelId);
}