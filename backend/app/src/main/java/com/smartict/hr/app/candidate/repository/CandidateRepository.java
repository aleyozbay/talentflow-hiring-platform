package com.smartict.hr.app.candidate.repository;

import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.base.repository.BaseRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CandidateRepository extends BaseRepository<Candidate> {
    // Duplicate aday var mi kontrolu icin methodlar
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByPhone(String phone);
    boolean existsByFirstNameIgnoreCase(String firstName);
    boolean existsByLastNameIgnoreCase(String lastName);
    long countByIsDeletedFalse();


}
