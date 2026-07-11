package com.smartict.hr.app.personnel.repository;

import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.base.repository.BaseRepository;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PersonnelRepository extends BaseRepository<Personnel> {

    Personnel findPersById(Long id);
    Optional<Personnel> findById(Long id);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    long countByIsDeletedFalse();
    long countByRole(EnumRole role);
}
