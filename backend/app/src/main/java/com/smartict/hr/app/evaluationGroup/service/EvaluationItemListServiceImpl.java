package com.smartict.hr.app.evaluationGroup.service;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;
import com.smartict.hr.app.evaluationGroup.repository.EvaluationItemListRepository;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.app.evaluationGroup.mapper.EvaluationItemListMapper;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * EvaluationItem ve EvaluationGroup ilişkilerini yöneten servis implementasyonu.
 * BaseServiceImpl ile temel CRUD işlemlerini sağlar.
 */
@Service("evaluationgrouplist")
public class EvaluationItemListServiceImpl extends BaseServiceImpl<EvaluationItemList, EvaluationItemListRequestDTO, EvaluationItemListResponseDTO> implements EvaluationItemListService {

    private final EvaluationItemListRepository evaluationItemListRepository;
    private final EvaluationGroupService evaluationGroupService;

    public EvaluationItemListServiceImpl(EvaluationItemListMapper mapper,
                                         EvaluationItemListRepository evaluationGroupListRepository,
                                         @Lazy EvaluationGroupService evaluationGroupService) {
        super(evaluationGroupListRepository, mapper);
        this.evaluationItemListRepository =evaluationGroupListRepository;
        this.evaluationGroupService = evaluationGroupService;
    }

    // Belirli bir EvaluationGroup ID'sine ait tüm ilişkileri siler.
    public void deleteByEvaluationGroupId(long id){
        evaluationItemListRepository.deleteByEvaluationGroupId(id);
    }

    public void deleteByEvaluationItemId(long id) {
        evaluationItemListRepository.deleteByEvaluationItemId(id);
    }
    // Belirli bir EvaluationItem ID'sine ait tüm EvaluationItemList kayıtlarını getirir.
    public List<EvaluationItemListResponseDTO> findByEvaluationItemId(Long evaluationItemId) {
        List<EvaluationItemList> entities = evaluationItemListRepository.findByEvaluationItemId(evaluationItemId);
        return mapper.toDto(entities);
    }

    public List<EvaluationGroup> findEvaluationGroupByEvaluationItemId(Long evaluationItemId) {
        List<EvaluationItemList> evaluationItemLists = evaluationItemListRepository.findByEvaluationItemId(evaluationItemId);
        List<EvaluationGroup> evaluationGroups = new ArrayList<>();
        for (EvaluationItemList evaluationItemList : evaluationItemLists) {
            evaluationGroups.add(evaluationGroupService.findById(evaluationItemList.getEvaluationGroupId()));
        }
        return evaluationGroups;
    }

    // Tüm evaluation item listelerini döndürür
    @Override
    public List<EvaluationItemList> findAll() {
        return evaluationItemListRepository.findAll();
    }

    @Override
    public List<EvaluationItemListResponseDTO> findByEvaluationGroupId(Long groupId) {
        List<EvaluationItemList> entities =
                evaluationItemListRepository.findAllByEvaluationGroupIdAndIsDeletedFalse(groupId);
        return mapper.toDto(entities);
    }
}