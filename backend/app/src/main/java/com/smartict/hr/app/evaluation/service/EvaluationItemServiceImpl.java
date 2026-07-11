package com.smartict.hr.app.evaluation.service;



import com.smartict.hr.app.evaluation.dto.EvaluationItemFilterDTO;
import com.smartict.hr.app.evaluation.entity.EvaluationItemResult;
import com.smartict.hr.app.evaluationGroup.service.EvaluationItemListService;
import com.smartict.hr.app.evaluationGroup.service.EvaluationItemListServiceImpl;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListRequestDTO;

import com.smartict.hr.app.evaluationGroup.entity.EvaluationGroup;
import com.smartict.hr.app.evaluationGroup.service.EvaluationGroupService;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.app.evaluation.dto.EvaluationItemRequest;
import com.smartict.hr.app.evaluation.dto.EvaluationItemResponse;
import com.smartict.hr.app.evaluation.entity.Evaluation;
import com.smartict.hr.app.evaluation.entity.EvaluationItem;
import com.smartict.hr.app.evaluation.mapper.EvaluationItemMapper;
import com.smartict.hr.app.evaluation.repository.EvaluationItemRepository;
import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service("evaluationitem")
public class EvaluationItemServiceImpl
        extends BaseServiceImpl<EvaluationItem, EvaluationItemRequest, EvaluationItemResponse> {

    private final EvaluationItemListServiceImpl evaluationGroupListService;
    private final EvaluationServiceImpl  evaluationServiceImpl;
    private final EvaluationItemMapper mapper;
    private final EvaluationItemRepository itemRepository;
    private final EvaluationGroupService evaluationGroupService;
    private final EvaluationItemResultServiceImpl evaluationItemResultService;
    private final EvaluationItemListService evaluationItemListService;


    public EvaluationItemServiceImpl(EvaluationItemRepository itemRepository,
                                     @Lazy EvaluationServiceImpl evaluationServiceImpl,
                                     EvaluationItemMapper mapper,
                                     EvaluationItemListServiceImpl evaluationGroupListService,
                                     EvaluationGroupService evaluationGroupService,
                                     @Lazy EvaluationItemResultServiceImpl evaluationItemResultService,
                                     EvaluationItemListService evaluationItemListService) {
        super(itemRepository, mapper);
        this.evaluationServiceImpl = evaluationServiceImpl;
        this.mapper = mapper;
        this.itemRepository = itemRepository;
        this.evaluationGroupListService = evaluationGroupListService;
        this.evaluationGroupService = evaluationGroupService;
        this.evaluationItemResultService = evaluationItemResultService;
        this.evaluationItemListService = evaluationItemListService;
    }

    @Override
    public List<EvaluationItemResponse> read() {
        return readAll();
    }
    public long getEvaluationItemCount() {
        return itemRepository.countByIsDeletedFalse();
    }

    // Yeni evaluation item oluşturma
    @Override
    @Transactional
    public EvaluationItemResponse create(EvaluationItemRequest request) {
        Evaluation evaluation = null;

        // evaluationId null değilse DB’den getir
        if (request.getEvaluationId() != null) {
            evaluation = evaluationServiceImpl.findById(request.getEvaluationId());
        }

        // DTO -> Entity
        EvaluationItem entity = mapper.toEntity(request);
        entity.setEvaluation(evaluation); // DB’den alınan gerçek entity

        EvaluationItem saved = itemRepository.save(entity);

        // EvaluationItemList kaydını oluştur
        EvaluationItemListRequestDTO listReq = new EvaluationItemListRequestDTO();
        listReq.setEvaluationItemId(saved.getId());
        listReq.setEvaluationGroupId(request.getEvaluationGroupId());
        evaluationGroupListService.create(listReq);

        return mapper.toDto(saved);
    }

    // ID ile evaluation item bulma
    public EvaluationItem findById(Long id) {
        return itemRepository.findById(id).orElseThrow(() ->
                new EntityNotFoundException("EvaluationItem not found: " + id));
    }

    // ID ile silme işlemi
    @Override
    public boolean delete(Long id) {
        Optional<EvaluationItem> optionalEntity = repository.findByIdAndIsDeletedFalse(id);
        if (optionalEntity.isPresent()) {
            EvaluationItem entity = optionalEntity.get();
            evaluationGroupListService.deleteByEvaluationItemId(id);
            repository.delete(entity);
            return true;
        }
        else {
            return false;
        }
    }

    // EvaluationId'ye göre tüm itemları bul
    public List<EvaluationItem> findByEvaluationId(Long evaluationId){
        return itemRepository.findEvaluationItemsByEvaluation_Id(evaluationId);
    }

    // Tüm evaluation itemları DTO olarak oku
    public List<EvaluationItemResponse> readAll() {
        List<EvaluationItem> evaluationItems = itemRepository.findAll();
        List<EvaluationItemListResponseDTO> evaluationGroups = evaluationGroupListService.read();

        List<EvaluationItemResponse> responses = new ArrayList<>();

        for (EvaluationItem item : evaluationItems) {
            EvaluationItemResponse response = new EvaluationItemResponse();

            // BaseEntity alanları
            response.setId(item.getId());
            response.setCreated_at(item.getCreated_at());
            response.setUpdated_at(item.getUpdated_at());
            response.setCreated_by(item.getCreated_by());
            response.setUpdated_by(item.getUpdated_by());
            response.setVersion(item.getVersion());
            response.setDeleted(item.isDeleted());

            // EvaluationItem alanları
            response.setEvaluationId(item.getEvaluation() != null ? item.getEvaluation().getId() : null);
            response.setTitle(item.getTitle());
            response.setEvaluationQuestion(item.getEvaluationQuestion());
            response.setDescription(item.getDescription());
            response.setExpectedResult(item.getExpectedResult());
            response.setMaxScore(item.getMaxScore());
            
            List<EvaluationGroup> groups = evaluationItemListService.findEvaluationGroupByEvaluationItemId(item.getId());
            response.setEvaluationGroups(groups);
            if (groups != null) {
                response.setEvaluationGroupName(groups.stream()
                    .map(EvaluationGroup::getName)
                    .filter(java.util.Objects::nonNull)
                    .collect(java.util.stream.Collectors.joining(", ")));
            }

            responses.add(response);
        }

        return responses;
    }

    // Evaluation item güncelleme (gruplarla birlikte)
    @Transactional
    public EvaluationItemResponse updateWithGroups(EvaluationItemRequest request) {
        if (request.getId() == null) {
            throw new IllegalArgumentException("ID alanı güncellemeler için gereklidir");
        }

        EvaluationItem existingItem = findById(request.getId());
        updateEvaluationReference(existingItem, request.getEvaluationId());
        updateBasicFields(existingItem, request);

        EvaluationItem updated = itemRepository.save(existingItem);
        updateGroupRelations(updated.getId(), request.getEvaluationGroupId());

        return buildResponseWithGroups(updated);
    }

    // Evaluation referansını güncelle
    private void updateEvaluationReference(EvaluationItem item, Long evaluationId) {
        item.setEvaluation(evaluationId != null ?
                evaluationServiceImpl.findById(evaluationId) : null);
    }
    // Temel alanları güncelle
    private void updateBasicFields(EvaluationItem item, EvaluationItemRequest request) {
        item.setTitle(request.getTitle());
        item.setEvaluationQuestion(request.getEvaluationQuestion());
        item.setDescription(request.getDescription());
        item.setExpectedResult(request.getExpectedResult());
        item.setMaxScore(request.getMaxScore());
    }
    // Grup ilişkilerini güncelle
    private void updateGroupRelations(Long itemId, Long groupId) {
        if (groupId != null) {
            evaluationGroupListService.deleteByEvaluationItemId(itemId);

            EvaluationItemListRequestDTO listReq = new EvaluationItemListRequestDTO();
            listReq.setEvaluationItemId(itemId);
            listReq.setEvaluationGroupId(groupId);
            evaluationGroupListService.create(listReq);
        }
    }

    // Response DTO oluştur (gruplar ile)
    private EvaluationItemResponse buildResponseWithGroups(EvaluationItem item) {

        EvaluationItemResponse response = new EvaluationItemResponse();
        response.setId(item.getId());
        response.setCreated_at(item.getCreated_at());
        response.setUpdated_at(item.getUpdated_at());
        response.setCreated_by(item.getCreated_by());
        response.setUpdated_by(item.getUpdated_by());
        response.setVersion(item.getVersion());
        response.setDeleted(item.isDeleted());
        response.setEvaluationId(item.getEvaluation() != null ? item.getEvaluation().getId() : null);
        response.setTitle(item.getTitle());
        response.setEvaluationQuestion(item.getEvaluationQuestion());
        response.setDescription(item.getDescription());
        response.setExpectedResult(item.getExpectedResult());
        response.setMaxScore(item.getMaxScore());
        
        List<EvaluationItemListResponseDTO> itemGroups = evaluationGroupListService.findByEvaluationItemId(item.getId());
        List<EvaluationGroup> groups = itemGroups.stream()
                .map(itemGroup -> evaluationGroupService.findById(itemGroup.getEvaluationGroupId()))
                .filter(Objects::nonNull)
                .toList();

        response.setEvaluationGroups(groups);
        response.setEvaluationGroupName(groups.stream()
             .map(EvaluationGroup::getName)
             .filter(Objects::nonNull)
             .collect(java.util.stream.Collectors.joining(", ")));
             
        return response;
    }
    // EvaluationItemId’ye göre grup adını al
    public String getEvaluationGroupNameByItemId(Long evaluationItemId) {
        List<EvaluationItemListResponseDTO> itemGroups = evaluationGroupListService.findByEvaluationItemId(evaluationItemId);
        if (!itemGroups.isEmpty()) {
            Long groupId = itemGroups.get(0).getEvaluationGroupId();
            EvaluationGroup group = evaluationGroupService.findById(groupId);
            return group != null ? group.getName() : null;
        }
        return null;
    }

    public boolean deleteControl(Long itemId) {
        List<EvaluationItemResult> results = evaluationItemResultService.findByEvaluationItemId(itemId);
        if(results.isEmpty()){
            return true;
        }
        else{
            return false;
        }
    }


    // Tüm evaluation itemları DTO olarak oku
    public EvaluationItemResponse read(Long itemId) {
        EvaluationItem evaluationItem = itemRepository.findEvaluationItemById(itemId);

        List<EvaluationItemResponse> responses = new ArrayList<>();


        EvaluationItemResponse response = new EvaluationItemResponse();

        // BaseEntity alanları
        response.setId(evaluationItem.getId());
        response.setCreated_at(evaluationItem.getCreated_at());
        response.setUpdated_at(evaluationItem.getUpdated_at());
        response.setCreated_by(evaluationItem.getCreated_by());
        response.setUpdated_by(evaluationItem.getUpdated_by());
        response.setVersion(evaluationItem.getVersion());
        response.setDeleted(evaluationItem.isDeleted());

        // EvaluationItem alanları
        response.setEvaluationId(evaluationItem.getEvaluation() != null ? evaluationItem.getEvaluation().getId() : null);
        response.setTitle(evaluationItem.getTitle());
        response.setEvaluationQuestion(evaluationItem.getEvaluationQuestion());
        response.setDescription(evaluationItem.getDescription());
        response.setExpectedResult(evaluationItem.getExpectedResult());
        response.setMaxScore(evaluationItem.getMaxScore());
        response.setEvaluationGroups(evaluationItemListService.findEvaluationGroupByEvaluationItemId(evaluationItem.getId()));


        responses.add(response);


        return response;
    }

    public Page<EvaluationItemResponse> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        // Eğer predicate ile filtreleme gerekiyorsa, burada oluşturulmalı
        Pageable pageable = PageRequest.of(paginationRequest.getPage(), paginationRequest.getSize());
        Page<EvaluationItem> page = itemRepository.findAll(pageable); // Gerekirse predicate eklenebilir
        List<EvaluationItemResponse> responses = new ArrayList<>();
        for (EvaluationItem item : page.getContent()) {
            EvaluationItemResponse response = mapper.toDto(item);
            response.setEvaluationGroups(evaluationItemListService.findEvaluationGroupByEvaluationItemId(item.getId()));
            responses.add(response);
        }
        return new PageImpl<>(responses, page.getPageable(), page.getTotalElements());
    }

    public Page<EvaluationItemResponse> readAllWithPagination(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<EvaluationItem> evaluationItemPage = itemRepository.findAll(pageable);
        List<EvaluationItemResponse> responses = new ArrayList<>();
        for (EvaluationItem item : evaluationItemPage.getContent()) {
            EvaluationItemResponse response = new EvaluationItemResponse();
            response.setId(item.getId());
            response.setCreated_at(item.getCreated_at());
            response.setUpdated_at(item.getUpdated_at());
            response.setCreated_by(item.getCreated_by());
            response.setUpdated_by(item.getUpdated_by());
            response.setVersion(item.getVersion());
            response.setDeleted(item.isDeleted());
            response.setEvaluationId(item.getEvaluation() != null ? item.getEvaluation().getId() : null);
            response.setTitle(item.getTitle());
            response.setEvaluationQuestion(item.getEvaluationQuestion());
            response.setDescription(item.getDescription());
            response.setExpectedResult(item.getExpectedResult());
            response.setMaxScore(item.getMaxScore());
            response.setEvaluationGroups(evaluationItemListService.findEvaluationGroupByEvaluationItemId(item.getId()));
            responses.add(response);
        }
        return new PageImpl<>(responses, pageable, evaluationItemPage.getTotalElements());
    }

    public Page<EvaluationItemResponse> findAll(EvaluationItemFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        Pageable pageable = PageRequest.of(paginationRequest.getPage(), paginationRequest.getSize());
        // Burada predicate ile filtreleme yapılabilir
        // Şimdilik sadece örnek olarak evaluationId, title, evaluationQuestion, maxScore, evaluationGroupId filtreleri uygulanıyor
        Page<EvaluationItem> page = itemRepository.findAll(pageable); // Gerekirse predicate eklenebilir
        List<EvaluationItemResponse> responses = new ArrayList<>();
        for (EvaluationItem item : page.getContent()) {
            boolean matches = true;
            if (filterDTO.getEvaluationId() != null && (item.getEvaluation() == null || !filterDTO.getEvaluationId().equals(item.getEvaluation().getId()))) {
                matches = false;
            }
            if (matches && filterDTO.getTitle() != null && !filterDTO.getTitle().isEmpty() && (item.getTitle() == null || !item.getTitle().toLowerCase().contains(filterDTO.getTitle().toLowerCase()))) {
                matches = false;
            }
            if (matches && filterDTO.getEvaluationQuestion() != null && !filterDTO.getEvaluationQuestion().isEmpty() && (item.getEvaluationQuestion() == null || !item.getEvaluationQuestion().toLowerCase().contains(filterDTO.getEvaluationQuestion().toLowerCase()))) {
                matches = false;
            }
            if (matches && filterDTO.getMaxScore() != null && !filterDTO.getMaxScore().equals(item.getMaxScore())) {
                matches = false;
            }
            // evaluationGroupId için grupları kontrol et
            if (matches && filterDTO.getEvaluationGroupId() != null) {
                List<EvaluationGroup> groups = evaluationItemListService.findEvaluationGroupByEvaluationItemId(item.getId());
                boolean groupMatch = groups.stream().anyMatch(g -> g.getId().equals(filterDTO.getEvaluationGroupId()));
                if (!groupMatch) {
                    matches = false;
                }
            }
            // evaluationGroupName ile filtreleme
            if (matches && filterDTO.getEvaluationGroupName() != null && !filterDTO.getEvaluationGroupName().isEmpty()) {
                List<EvaluationGroup> groups = evaluationItemListService.findEvaluationGroupByEvaluationItemId(item.getId());
                boolean groupNameMatch = groups.stream().anyMatch(g -> g.getName() != null && g.getName().equalsIgnoreCase(filterDTO.getEvaluationGroupName()));
                if (!groupNameMatch) {
                    matches = false;
                }
            }
            if (matches) {
                EvaluationItemResponse response = mapper.toDto(item);
                response.setEvaluationGroups(evaluationItemListService.findEvaluationGroupByEvaluationItemId(item.getId()));
                responses.add(response);
            }
        }
        return new PageImpl<>(responses, pageable, responses.size());
    }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof com.smartict.hr.app.evaluation.dto.EvaluationFilterDTO filter) {
            if (filter.getEvaluationGroupName() != null) {
                // EvaluationGroup join gerekebilir, şimdilik basit tutuyoruz
                builder.addEquals("evaluationGroupId", filter.getEvaluationGroupName());
            }
            builder.addContains("title", filter.getTitle());
            if (filter.getMaxScore() != null) {
                builder.addEquals("maxScore", filter.getMaxScore());
            }
        }
    }

}
