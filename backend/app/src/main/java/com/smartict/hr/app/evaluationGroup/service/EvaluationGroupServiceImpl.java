package com.smartict.hr.app.evaluationGroup.service;


import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluation.service.EvaluationItemResultServiceImpl;
import com.smartict.hr.app.evaluation.service.EvaluationItemServiceImpl;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationGroupResponseDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.mapper.EvaluationGroupMapper;
import com.smartict.hr.app.evaluationGroup.repository.EvaluationGroupRepository;
import com.smartict.hr.app.evaluationGroup.entity.EvaluationItemList;

import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service("evaluationGroup")
public class EvaluationGroupServiceImpl extends BaseServiceImpl<EvaluationGroup, EvaluationGroupRequestDTO, EvaluationGroupResponseDTO> implements EvaluationGroupService {

    private final EvaluationGroupRepository evaluationGroupRepository;
    private final EvaluationItemListService evaluationGroupListService;
    private final EvaluationItemResultServiceImpl evaluationItemResultService;
    private final EvaluationItemServiceImpl evaluationItemService;


    public EvaluationGroupServiceImpl(EvaluationGroupRepository repository,
                                      EvaluationGroupMapper mapper,
                                      @Lazy EvaluationItemListService evaluationGroupListService,
                                      EvaluationItemResultServiceImpl evaluationItemResultService,
                                      @Lazy EvaluationItemServiceImpl evaluationItemService) {
        super(repository, mapper);
        this.evaluationGroupRepository = repository;
        this.evaluationGroupListService = evaluationGroupListService;
        this.evaluationItemResultService = evaluationItemResultService;
        this.evaluationItemService = evaluationItemService;
    }

    // Grup silme işlemi (ilişkili item listeleri de silinir)
    @Override
    public boolean delete(Long groupId) {

        if (!deleteControl(groupId)) {
            throw new RuntimeException(
                    "Bu EvaluationGroup kullanıldığı için silinemez."
            );
        }
        EvaluationGroup entity = repository.findByIdAndIsDeletedFalse(groupId)
                .orElseThrow(() -> new RuntimeException("EvaluationGroup not found"));
        repository.delete(entity);
        return true;
    }

    public void deleteAllByIds(List<Long> ids) {
        for (Long id : ids) {
            delete(id); // mevcut delete metodu soft/hard delete mantığına göre çalışır
        }
    }


    // ID ile EvaluationGroup bul
    @Override
    public EvaluationGroup findById(Long id) {
        return evaluationGroupRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("EvaluationGroup not found with ID: " + id));
    }

    // Grup ID’ye göre EvaluationItem listelerini getir
    public List<EvaluationItemResponse> readUnassignedEvaItemByGroupId(Long groupId, Long candidateId) {
        List<EvaluationItemList> evaluationItemsList = evaluationGroupListService.findAll();
        List<EvaluationItemResponse> evaluationItemResponses = new ArrayList<>();

        List<EvaluationItemResult> candidateResults = evaluationItemResultService.findByCandidateIdAsEntity(candidateId);
        Set<Long> assignedItemIds = candidateResults.stream()
                .map(result -> result.getEvaluationItem().getId())
                .collect(Collectors.toSet());

        for (EvaluationItemList itemList : evaluationItemsList) {
            if (itemList.getEvaluationGroupId().equals(groupId)) {
                Long itemId = itemList.getEvaluationItemId();

                // Eğer bu item adaya atanmamışsa listeye ekle
                if (!assignedItemIds.contains(itemId)) {
                    EvaluationItem evaluationItem = null;
                    try {
                        evaluationItem = evaluationItemService.findById(itemId);
                    } catch (EntityNotFoundException e) {
                        // Item bulunamadı, null olarak kalacak
                    }

                    if (evaluationItem != null) {
                        // Response DTO oluştur
                        EvaluationItemResponse response = new EvaluationItemResponse();

                        // Base alanlar
                        response.setId(evaluationItem.getId());
                        response.setCreated_at(evaluationItem.getCreated_at());
                        response.setUpdated_at(evaluationItem.getUpdated_at());
                        response.setCreated_by(evaluationItem.getCreated_by());
                        response.setUpdated_by(evaluationItem.getUpdated_by());
                        response.setVersion(evaluationItem.getVersion());
                        response.setDeleted(evaluationItem.isDeleted());

                        // Diğer alanlar
                        response.setEvaluationId(
                                evaluationItem.getEvaluation() != null ? evaluationItem.getEvaluation().getId() : null
                        );
                        response.setTitle(evaluationItem.getTitle());
                        response.setEvaluationQuestion(evaluationItem.getEvaluationQuestion());
                        response.setDescription(evaluationItem.getDescription());
                        response.setExpectedResult(evaluationItem.getExpectedResult());
                        response.setMaxScore(evaluationItem.getMaxScore());

                        // EvaluationGroup set et (sadece name ile)
                        EvaluationGroup group = evaluationGroupRepository.findById(itemList.getEvaluationGroupId())
                                .orElse(null);
                        if (group != null) {
                            EvaluationGroup onlyNameGroup = new EvaluationGroup();
                            onlyNameGroup.setId(group.getId());
                            onlyNameGroup.setName(group.getName());
                            onlyNameGroup.setCreated_at(group.getCreated_at());
                            onlyNameGroup.setUpdated_at(group.getUpdated_at());
                            onlyNameGroup.setCreated_by(group.getCreated_by());
                            onlyNameGroup.setUpdated_by(group.getUpdated_by());
                            onlyNameGroup.setVersion(group.getVersion());
                            onlyNameGroup.setDeleted(group.isDeleted());

                            response.setEvaluationGroups(List.of(onlyNameGroup));
                        }

                        evaluationItemResponses.add(response);
                    }
                }
            }
        }

        return evaluationItemResponses;
    }

    // Grup ID, aday ID ve personel ID'ye göre EvaluationItem listelerini getir
    @Override
    public List<EvaluationItemResponse> readUnassignedEvaItemByGroupId(Long groupId, Long candidateId, Long personnelId) {
        List<EvaluationItemList> evaluationItemsList = evaluationGroupListService.findAll();
        List<EvaluationItemResponse> evaluationItemResponses = new ArrayList<>();

        // Adaya atanmış itemId'ler
        Set<Long> candidateAssigned = evaluationItemResultService.findByCandidateIdAsEntity(candidateId)
                .stream().map(r -> r.getEvaluationItem().getId()).collect(Collectors.toSet());
        // Personele atanmış itemId'ler
        Set<Long> personnelAssigned = evaluationItemResultService.findByPersonnelIdAsEntity(personnelId)
                .stream().map(r -> r.getEvaluationItem().getId()).collect(Collectors.toSet());

        for (EvaluationItemList itemList : evaluationItemsList) {
            if (itemList.getEvaluationGroupId().equals(groupId)) {
                Long itemId = itemList.getEvaluationItemId();
                boolean assignedToCandidate = candidateAssigned.contains(itemId);
                boolean assignedToPersonnel = personnelAssigned.contains(itemId);
                // Eğer item hem adaya hem personele atanmışsa atla
                if (assignedToCandidate && assignedToPersonnel) {
                    continue;
                }
                // Diğer tüm durumlarda (hiç kimseye atanmamış, sadece adaya atanmış, sadece personele atanmış) ekle
                EvaluationItem evaluationItem = null;
                try {
                    evaluationItem = evaluationItemService.findById(itemId);
                } catch (EntityNotFoundException e) {
                    // Item bulunamadı, null olarak kalacak
                }
                if (evaluationItem != null) {
                    EvaluationItemResponse response = new EvaluationItemResponse();
                    response.setId(evaluationItem.getId());
                    response.setCreated_at(evaluationItem.getCreated_at());
                    response.setUpdated_at(evaluationItem.getUpdated_at());
                    response.setCreated_by(evaluationItem.getCreated_by());
                    response.setUpdated_by(evaluationItem.getUpdated_by());
                    response.setVersion(evaluationItem.getVersion());
                    response.setDeleted(evaluationItem.isDeleted());
                    response.setEvaluationId(
                            evaluationItem.getEvaluation() != null ? evaluationItem.getEvaluation().getId() : null
                    );
                    response.setTitle(evaluationItem.getTitle());
                    response.setEvaluationQuestion(evaluationItem.getEvaluationQuestion());
                    response.setDescription(evaluationItem.getDescription());
                    response.setExpectedResult(evaluationItem.getExpectedResult());
                    response.setMaxScore(evaluationItem.getMaxScore());
                    EvaluationGroup group = evaluationGroupRepository.findById(itemList.getEvaluationGroupId())
                            .orElse(null);
                    if (group != null) {
                        EvaluationGroup onlyNameGroup = new EvaluationGroup();
                        onlyNameGroup.setId(group.getId());
                        onlyNameGroup.setName(group.getName());
                        onlyNameGroup.setCreated_at(group.getCreated_at());
                        onlyNameGroup.setUpdated_at(group.getUpdated_at());
                        onlyNameGroup.setCreated_by(group.getCreated_by());
                        onlyNameGroup.setUpdated_by(group.getUpdated_by());
                        onlyNameGroup.setVersion(group.getVersion());
                        onlyNameGroup.setDeleted(group.isDeleted());
                        response.setEvaluationGroups(List.of(onlyNameGroup));
                    }
                    evaluationItemResponses.add(response);
                }
            }
        }

        return evaluationItemResponses;
    }

    // Grup oluşturma, isim kontrolü ile
    @Override
    public EvaluationGroupResponseDTO create(EvaluationGroupRequestDTO dto) {
        String name = dto.getName().toLowerCase();
        EvaluationGroup existing = evaluationGroupRepository.findByNameIgnoreCase(name);
        if (existing != null) {
            throw new RuntimeException("Already exists");
        }

        EvaluationGroup entity = repository.save(mapper.toEntity(dto));
        return mapper.toDto(entity);
    }

    // EvaluationItem bir EvaluationGroup ile bağlantılıysa silinmesin
    public boolean deleteControl(Long groupId) {
        List<EvaluationItemListResponseDTO> results = evaluationGroupListService.findByEvaluationGroupId(groupId);
        return results.isEmpty();
    }

}
