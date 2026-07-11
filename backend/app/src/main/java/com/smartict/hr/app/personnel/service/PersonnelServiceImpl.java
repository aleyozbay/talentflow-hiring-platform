package com.smartict.hr.app.personnel.service;

import com.smartict.hr.app.personnel.dto.PersonnelRequestDTO;
import com.smartict.hr.app.personnel.dto.PersonnelResponseDTO;
import com.smartict.hr.app.personnel.dto.PersonnelUpdateDTO;
import com.smartict.hr.app.personnel.dto.ResetPersonnelPasswordRequestDTO;
import com.smartict.hr.app.personnel.dto.ResetPersonnelPasswordResponseDTO;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.personnel.exception.DuplicatePersonnelException;
import com.smartict.hr.app.personnel.mapper.PersonnelMapper;
import com.smartict.hr.app.personnel.repository.PersonnelRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import com.smartict.hr.common.constant.enums.EnumRole;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service("personnel")
public class PersonnelServiceImpl
        extends BaseServiceImpl<Personnel, PersonnelRequestDTO, PersonnelResponseDTO> {

    private final PersonnelRepository personnelRepository;
    private final PersonnelMapper personnelMapper;
    private final PasswordEncoder passwordEncoder;

    public PersonnelServiceImpl(
            PersonnelRepository personnelRepository,
            PersonnelMapper personnelMapper,
            PasswordEncoder passwordEncoder
    ) {
        super(personnelRepository, personnelMapper);
        this.personnelRepository = personnelRepository;
        this.personnelMapper = personnelMapper;
        this.passwordEncoder = passwordEncoder;
    }

    // =========================
    // BASIC OPERATIONS
    // =========================

    public Personnel findById(Long id) {
        return personnelRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("Personnel with id " + id + " not found"));
    }

    public Personnel updateProfile(Long id, PersonnelUpdateDTO dto) {
        Personnel personnel = findById(id);

        personnel.setEmail(dto.getEmail());
        personnel.setFirstName(dto.getFirstName());
        personnel.setLastName(dto.getLastName());
        personnel.setAddress(dto.getAddress());
        personnel.setPhone(dto.getPhone());

        return personnelRepository.save(personnel);
    }

    // =========================
    // COUNT (ONLY OWN ENTITY)
    // =========================

    public long getPersonnelCount() {
        return personnelRepository.countByIsDeletedFalse();
    }

    // =========================
    // CREATE
    // =========================

    @Override
    public PersonnelResponseDTO create(PersonnelRequestDTO dto) {

        if (isDuplicatePersonnel(dto)) {
            throw new DuplicatePersonnelException("Bu personel zaten var");
        }

        Personnel personnel = new Personnel();
        personnel.setFirstName(dto.getFirstName());
        personnel.setLastName(dto.getLastName());
        personnel.setEmail(dto.getEmail());
        personnel.setPhone(dto.getPhone());
        personnel.setAddress(dto.getAddress());

        EnumRole role = dto.getRole() != null
                ? dto.getRole()
                : EnumRole.ROLE_PERSONEL;
        personnel.setRole(role);

        String rawPassword = "Sm@rtICT" + dto.getFirstName().toLowerCase();
        personnel.setPassword(passwordEncoder.encode(rawPassword));

        Personnel saved = personnelRepository.save(personnel);

        saved.setUsername(
                saved.getFirstName().toLowerCase()
                        + saved.getLastName().toLowerCase()
                        + saved.getId()
        );

        return personnelMapper.toDto(
                personnelRepository.save(saved)
        );
    }

    private boolean isDuplicatePersonnel(PersonnelRequestDTO dto) {
        return (dto.getEmail() != null
                && personnelRepository.existsByEmail(dto.getEmail().toLowerCase().trim()))
                || (dto.getPhone() != null
                && personnelRepository.existsByPhone(dto.getPhone()));
    }

    // =========================
    // RESET PASSWORD
    // =========================

    public ResetPersonnelPasswordResponseDTO resetPassword(
            Long personnelId,
            ResetPersonnelPasswordRequestDTO request
    ) {

        Personnel personnel = findById(personnelId);

        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            return ResetPersonnelPasswordResponseDTO.error(
                    "Password must be at least 6 characters long");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ResetPersonnelPasswordResponseDTO.error(
                    "New password and confirm password do not match");
        }

        personnel.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );
        personnelRepository.save(personnel);

        return ResetPersonnelPasswordResponseDTO.success(
                "Personnel password reset successfully");
    }

    public PersonnelResponseDTO setRole(Long personnelId) {

        Personnel personnel = personnelRepository.findById(personnelId)
                .orElseThrow(() ->
                        new EntityNotFoundException("Personnel not found"));

        personnel.setRole(EnumRole.ROLE_ADMIN);
        personnelRepository.save(personnel);

        return mapper.toDto(personnel);
    }

    public PersonnelResponseDTO removeAdminRole(Long personnelId) {

        Personnel personnel = personnelRepository.findById(personnelId)
                .orElseThrow(() ->
                        new EntityNotFoundException("Personnel not found"));

        personnel.setRole(EnumRole.ROLE_PERSONEL);
        personnelRepository.save(personnel);
        long adminCount = personnelRepository.countByRole(EnumRole.ROLE_ADMIN);
        if(adminCount == 0) {
            personnel.setRole(EnumRole.ROLE_ADMIN);
            personnelRepository.save(personnel);
            throw new IllegalStateException("En az bir admin olmalıdır. Bu personel admin rolünden çıkarılamaz.");
        }
        return mapper.toDto(personnel);
     }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO filterDTO, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (filterDTO instanceof com.smartict.hr.app.personnel.dto.PersonnelFilterDTO filter) {
            builder.addContains("firstName", filter.getFirstName());
            builder.addContains("lastName", filter.getLastName());
            builder.addContains("email", filter.getEmail());
            builder.addContains("phone", filter.getPhone());
        }
    }
}
