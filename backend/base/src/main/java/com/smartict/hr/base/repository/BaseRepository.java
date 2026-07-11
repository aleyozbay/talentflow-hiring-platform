package com.smartict.hr.base.repository;

import com.smartict.hr.base.entity.BaseEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.NoRepositoryBean;

import java.util.List;
import java.util.Optional;

import org.springframework.data.querydsl.QuerydslPredicateExecutor;

@NoRepositoryBean
public interface BaseRepository<E extends BaseEntity> extends JpaRepository<E, Long>, QuerydslPredicateExecutor<E> {
    Optional<E> findByIdAndIsDeletedFalse(Long id);

    @Query("SELECT t FROM #{#entityName} t WHERE t.isDeleted = false ORDER BY t.id ASC")
    List<E> findAllByIsDeletedFalse();

    Page<E> findAllByIsDeletedFalse(Pageable pageable);
}



