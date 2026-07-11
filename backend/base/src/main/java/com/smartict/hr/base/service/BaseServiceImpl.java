package com.smartict.hr.base.service;

import com.querydsl.core.types.Predicate;
import com.querydsl.core.types.dsl.PathBuilder;
import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.base.dto.ResponseDTO;
import com.smartict.hr.base.entity.BaseEntity;
import com.smartict.hr.base.mapper.BaseMapper;
import com.smartict.hr.base.repository.BaseRepository;
import com.smartict.hr.base.util.PredicateBuilder;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.data.domain.Page;

import java.lang.reflect.ParameterizedType;
import java.util.List;
import java.util.Optional;

import static java.beans.Introspector.decapitalize;


public abstract class BaseServiceImpl<E extends BaseEntity, REQ extends RequestDTO, RES extends ResponseDTO> implements BaseService<REQ, RES> {

    protected final BaseMapper<E, REQ, RES> mapper;
    protected final BaseRepository<E> repository;

    public BaseServiceImpl(BaseRepository<E> repository,
                           BaseMapper<E, REQ, RES> mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Override
    public RES read(Long id) {
        Optional<E> entity = repository.findByIdAndIsDeletedFalse(id);
        if(entity.isPresent()) {
            return mapper.toDto(entity.get());
        }
        else{
            throw new EntityNotFoundException("Entity not found");
        }
    }

    @Override
    public List<RES> read() {
        return mapper.toDto(repository.findAllByIsDeletedFalse());
    }

    @Override
    public RES create(REQ dto) {
        E entity = repository.save(mapper.toEntity(dto));
        return mapper.toDto(entity);
    }

    @Override
    public RES update(REQ updated) {
        Long id = updated.getId();

        E existing = repository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new EntityNotFoundException("Entity not found"));

        mapper.updateEntityFromDto(updated, existing);

        E newEntity = repository.save(existing);

        return mapper.toDto(newEntity);
    }

    @Override
    public boolean softDelete(Long id) {
        Optional<E> optionalEntity = repository.findByIdAndIsDeletedFalse(id);
        if (optionalEntity.isPresent()) {
            E entity = optionalEntity.get();
            entity.setDeleted(true);
            repository.save(entity);
            return true;
        }
        else {
            return false;
        }
    }

    @Override
    public boolean delete(Long id) {
        Optional<E> optionalEntity = repository.findByIdAndIsDeletedFalse(id);
        if (optionalEntity.isPresent()) {
            E entity = optionalEntity.get();
            repository.delete(entity);
            return true;
        }
        else {
            return false;
        }
    }

    @Override
    public Page<RES> findAll(PaginationRequestDTO paginationRequest) {
        Page<E> page = repository.findAllByIsDeletedFalse(paginationRequest.toPageable());
        return page.map(mapper::toDto);
    }

    @Override
    @SuppressWarnings("unchecked")
    public Page<RES> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        // Entity sınıfını reflection ile bul
        Class<E> entityClass = (Class<E>) ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0];
        String entityName = decapitalize(entityClass.getSimpleName());
        
        PathBuilder<E> entityPath = new PathBuilder<>(entityClass, entityName);
        
        PredicateBuilder builder = new PredicateBuilder();
        
        if (filterDTO != null) {
            // Base filtreler
            if (filterDTO.getId() != null) {
                builder.addEquals("id", filterDTO.getId());
            }
            if (filterDTO.getIds() != null && !filterDTO.getIds().isEmpty()) {
                builder.addIn("id", filterDTO.getIds());
            }
            builder.addDateRange("created_at", filterDTO.getCreatedAtFrom(), filterDTO.getCreatedAtTo());
            builder.addDateRange("updated_at", filterDTO.getUpdatedAtFrom(), filterDTO.getUpdatedAtTo());
            
            // Soft delete (varsayılan: silinmemişler)
            if (filterDTO.getIncludeDeleted() == null || !filterDTO.getIncludeDeleted()) {
                 builder.addEquals("isDeleted", false);
            }
            
            // Custom filtreleri uygula
            applyCustomFilters(filterDTO, builder);
        } else {
             // DTO null ise sadece silinmemişleri getir
             builder.addEquals("isDeleted", false);
        }
        
        Predicate predicate = builder.buildWith(entityPath);
        
        // Eğer tüm filtreler boşsa ve null döndüyse (PredicateBuilder mantığıyla boolean builder null dönmez ama check edelim)
        if (predicate == null) {
             return findAll(paginationRequest);
        }
        
        // Sort field'ını normalize et
        org.springframework.data.domain.Pageable pageable = paginationRequest.toPageable();
        String sortField = paginationRequest.getSortBy();
        if (sortField != null && (sortField.equals("created_at") || sortField.equals("createdAt"))) {
            // created_at için id kullan 
            org.springframework.data.domain.Sort.Direction direction = paginationRequest.getSortDirection() != null 
                    && paginationRequest.getSortDirection().equalsIgnoreCase("desc")
                    ? org.springframework.data.domain.Sort.Direction.DESC
                    : org.springframework.data.domain.Sort.Direction.ASC;
            org.springframework.data.domain.Sort sort = org.springframework.data.domain.Sort.by(direction, "id");
            pageable = org.springframework.data.domain.PageRequest.of(
                    pageable.getPageNumber(), 
                    pageable.getPageSize(), 
                    sort
            );
        }
        
        Page<E> page = repository.findAll(predicate, pageable);
        return page.map(mapper::toDto);
    }
    
    /**
     * Alt sınıfların özel filtreleri eklemesi için hook metod
     */
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO filterDTO, com.smartict.hr.base.util.PredicateBuilder builder) {
        // Varsayılan implementasyon boş
    }

    @Override
    public List<RES> readForExport() {
        return read();
    }

    @Override
    public List<RES> readByIds(List<Long> ids) {
        return repository.findAllById(ids)
                .stream()
                .map(mapper::toDto)
                .toList();
    }
}