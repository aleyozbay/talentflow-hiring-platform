package com.smartict.hr.app.application.repository;

import com.smartict.hr.app.application.entity.ApplicationType;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ApplicationTypeRepository extends BaseRepository<ApplicationType> {
    boolean existsByTypeName(String typeName);
}
