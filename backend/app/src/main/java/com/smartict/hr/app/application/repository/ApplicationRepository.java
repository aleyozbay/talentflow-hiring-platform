package com.smartict.hr.app.application.repository;

import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends BaseRepository<Application> {
    Optional<Application> findById(Long applicationId);
    List<Application> findByCandidatesContaining(Long candidateId);
    List<Application> findByApplicationType(Long applicationType);
    long countByIsDeletedFalse();
}