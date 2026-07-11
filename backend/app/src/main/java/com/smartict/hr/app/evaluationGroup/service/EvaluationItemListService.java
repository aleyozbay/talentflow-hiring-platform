package com.smartict.hr.app.evaluationGroup.service;

import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;
import com.smartict.hr.base.service.BaseService;

import java.util.List;

/*
 * EvaluationItem ile EvaluationGroup arasındaki ilişkiyi yöneten servis interface’i.
 * BaseService üzerinden temel CRUD işlemlerini sağlar.
 */
public interface EvaluationItemListService extends BaseService <EvaluationItemListRequestDTO, EvaluationItemListResponseDTO>{
    void deleteByEvaluationGroupId(long id);
    void deleteByEvaluationItemId(long id);
    List<EvaluationItemListResponseDTO> findByEvaluationItemId(Long evaluationItemId);
    public List<EvaluationGroup> findEvaluationGroupByEvaluationItemId(Long evaluationItemId);
    List<EvaluationItemList> findAll();
    List<EvaluationItemListResponseDTO> findByEvaluationGroupId(Long groupId);

}