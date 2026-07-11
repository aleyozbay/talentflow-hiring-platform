package com.smartict.hr.app.application.service;

import com.smartict.hr.app.application.constant.ApplicationStatusEnum;
import com.smartict.hr.app.application.dto.*;
import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.app.application.mapper.ApplicationMapper;
import com.smartict.hr.app.application.repository.ApplicationRepository;
import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.security.repository.UserRepository;
import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service("application")
public class ApplicationServiceImpl extends BaseServiceImpl<Application, ApplicationRequestDTO, ApplicationResponseDTO> {

    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final CandidateServiceImpl candidateServiceImpl;
    private final ApplicationTypeServiceImpl applicationTypeServiceImpl;

    public ApplicationServiceImpl(ApplicationRepository repository,
                                  ApplicationMapper mapper,
                                  ApplicationRepository applicationRepository,
                                  UserRepository userRepository,
                                  CandidateServiceImpl candidateServiceImpl, ApplicationTypeServiceImpl applicationTypeServiceImpl) {
        super(repository, mapper);
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.candidateServiceImpl = candidateServiceImpl;
        this.applicationTypeServiceImpl = applicationTypeServiceImpl;
    }

    public long getApplicationCount() {
        return applicationRepository.countByIsDeletedFalse();
    }

    @Override
    public ApplicationResponseDTO create(ApplicationRequestDTO dto) {
        Application application = mapper.toEntity(dto);
        applicationRepository.save(application);
        ApplicationResponseDTO response = mapper.toDto(application);
        var appType = applicationTypeServiceImpl.findById(application.getApplicationType());
        response.setApplicationType(
                appType != null ? appType.getTypeName() : "Tanımsız"
        );
        return response;
    }
    @Override
    public ApplicationResponseDTO update(ApplicationRequestDTO dto) {
        Application existingApplication = applicationRepository.findById(dto.getId())
                .orElseThrow(() -> new EntityNotFoundException("Application not found with id: " + dto.getId()));

        existingApplication.setApplicationDate(dto.getApplicationDate());
        existingApplication.setApplicationStatus(dto.getApplicationStatus());
        existingApplication.setApplicationDetails(dto.getApplicationDetails());
        existingApplication.setApplicationTitle(dto.getApplicationTitle());

        if (dto.getApplicationType() != null) {
            existingApplication.setApplicationType(dto.getApplicationType());
        }

        if (dto.getCandidates() != null) {
            existingApplication.setCandidates(dto.getCandidates());
        }
        Application savedApplication = applicationRepository.save(existingApplication);
        ApplicationResponseDTO response = mapper.toDto(savedApplication);
        var appType = applicationTypeServiceImpl.findById(savedApplication.getApplicationType());
        response.setApplicationType(
                appType != null ? appType.getTypeName() : "Tanımsız"
        );
        if (savedApplication.getCandidates() != null) {
            List<CandidateResponseDTO> candidateDetails = new ArrayList<>();
            for (Long candidateId : savedApplication.getCandidates()) {
                CandidateResponseDTO candidateDto = candidateServiceImpl.toDTO(candidateServiceImpl.findById(candidateId));
                candidateDetails.add(candidateDto);
            }
            response.setCandidates(candidateDetails);
        }

        return response;
    }

    private void setApplicationTypeName(ApplicationResponseDTO dto, Application entity) {
        if (entity.getApplicationType() == null) {
            dto.setApplicationType("Tanımsız");
            return;
        }

        var appType = applicationTypeServiceImpl.findById(entity.getApplicationType());
        if (appType == null) {
            dto.setApplicationType("Silinmiş / Geçersiz Tip");
            return;
        }

        dto.setApplicationType(appType.getTypeName());
    }

    @Override
    public List<ApplicationResponseDTO> read(){
        List<Application> applications = repository.findAllByIsDeletedFalse();
        List<ApplicationResponseDTO> responseDTOs = new ArrayList<>();
        for (Application application : applications) {
            ApplicationResponseDTO responseDto = mapper.toDto(application);
            setApplicationTypeName(responseDto, application);
            responseDTOs.add(responseDto);
        }
        return responseDTOs;
    }

    // Candidate Id'ye bağlı olan Application'ı döndüren metod
    public Application findAllByCandidateId(long id) {
        List<Application> applications = applicationRepository.findByCandidatesContaining(id);
        if (applications != null && !applications.isEmpty()) {
            return applications.get(0);
        }
        return null;
    }

    //Application'ın Status'unu değiştirmek için kullanılan metod
    public void setApplicationStatus(String status, Long applicationId) {
        Application application = applicationRepository.findById(applicationId).orElse(null);

        application.setApplicationStatus(ApplicationStatusEnum.valueOf(status));
        applicationRepository.save(application);
    }

    //Application'a candidate ekleyen metod
    public ApplicationAddCandidateResponseDTO addCandidateToApplication(ApplicationAddCandidateRequestDTO dto) {
        Application application = applicationRepository.findById(dto.getApplicationId()).orElse(null);
        candidateServiceImpl.findById(dto.getCandidateId());
        repository.findById(dto.getApplicationId()).orElseThrow(() -> new EntityNotFoundException("ID " + dto.getApplicationId() + " ile başvuru bulunamadı"));
        if(application != null) {
            if(application.getCandidates() == null){
                application.setCandidates(new ArrayList<>());
            }

            List<Long> newCandidateList = application.getCandidates();
            if (!newCandidateList.contains(Long.valueOf(dto.getCandidateId()))) {
                newCandidateList.add(dto.getCandidateId());
                application.setCandidates(newCandidateList);
                applicationRepository.save(application);
            }

            ApplicationAddCandidateResponseDTO response = new ApplicationAddCandidateResponseDTO();
            response.setApplicationDate(application.getApplicationDate());
            response.setApplicationTitle(application.getApplicationTitle());
            var appType = applicationTypeServiceImpl.findById(application.getApplicationType());
            response.setApplicationType(
                    appType != null ? appType.getTypeName() : "Tanımsız"
            );
            response.setApplicationStatus(application.getApplicationStatus());
            response.setCandidateId(dto.getCandidateId());

            return response;
        }
        else{
            return null;
        }
    }

    //Application bilgilerinin yanında kayıtlı candidate'ları da döndüren metod
    public ApplicationReadByIdResponseDTO readWithCandidates(long id){
        ApplicationReadByIdResponseDTO response = new ApplicationReadByIdResponseDTO();
        Application application = applicationRepository.findById(id).orElse(null);

        response.setApplicationTitle(application.getApplicationTitle());
        response.setId(application.getId());
        response.setCreated_at(application.getCreated_at());
        response.setUpdated_at(application.getUpdated_at());
        response.setCreated_by(application.getCreated_by());
        response.setUpdated_by(application.getUpdated_by());
        response.setApplicationDetails(application.getApplicationDetails());
        response.setVersion(application.getVersion());
        response.setApplicationDate(application.getApplicationDate());
        response.setApplicationType(applicationTypeServiceImpl.findById(application.getApplicationType()).getTypeName());
        response.setApplicationStatus(application.getApplicationStatus());

        List<CandidateResponseDTO> allCandidateInfo = new ArrayList<>();

        for(Long candidateId : application.getCandidates()){
            CandidateResponseDTO candidateResponseDTO = candidateServiceImpl.toDTO(candidateServiceImpl.findById(candidateId));
            allCandidateInfo.add(candidateResponseDTO);
        }

        response.setCandidates(allCandidateInfo);

        return response;
    }

    //Candidate-Application bağlantısını silen metod
    public boolean deleteCandidateFromApplication(long applicationId, long candidateId) {
        Application application = applicationRepository.findById(applicationId).orElse(null);
        if(application != null && application.getCandidates() != null) {
            List<Long> candidates = application.getCandidates();
            boolean removed = candidates.remove(Long.valueOf(candidateId));
            if (removed) {
                application.setCandidates(candidates);
                applicationRepository.save(application);
                return true;
            }
        }
        return false;
    }

    //Id kullanılarak Application'ı silen metod
    public Optional<Application> findById(Long applicationId) {
        return applicationRepository.findById(applicationId);
    }

    //Tüm Application Title ve Id'leri döndüren metod
    public List<ApplicationTitleAndIdResponseDTO> getAllApplicationIdAndTitle(){
        List<ApplicationTitleAndIdResponseDTO> response = new ArrayList<>();
        applicationRepository.findAll().forEach(application -> {
            ApplicationTitleAndIdResponseDTO responseDTO = new ApplicationTitleAndIdResponseDTO();
            responseDTO.setId(application.getId());
            responseDTO.setApplicationTitle(application.getApplicationTitle());
            responseDTO.setApplicationId(application.getId());
            responseDTO.setCreated_at(application.getCreated_at());
            responseDTO.setUpdated_at(application.getUpdated_at());
            responseDTO.setCreated_by(application.getCreated_by());
            responseDTO.setUpdated_by(application.getUpdated_by());
            responseDTO.setVersion(application.getVersion());
            response.add(responseDTO);
        });
        return response;
    }

    // Tüm Application'ları pagination ile döndüren metod
    public Page<ApplicationResponseDTO> readAllWithPagination(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        List<Application> applications = repository.findAllByIsDeletedFalse();
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), applications.size());
        List<ApplicationResponseDTO> responseDTOs = new ArrayList<>();
        for (Application application : applications.subList(start, end)) {
            ApplicationResponseDTO responseDto = mapper.toDto(application);
            setApplicationTypeName(responseDto, application);
            responseDTOs.add(responseDto);
        }
        return new PageImpl<>(responseDTOs, pageable, applications.size());
    }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof com.smartict.hr.app.application.dto.ApplicationFilterDTO filter) {
            if (filter.getApplicationType() != null) {
                builder.addEquals("applicationType", filter.getApplicationType());
            }
            builder.addContains("applicationTitle", filter.getApplicationTitle());
            builder.addEquals("applicationStatus", filter.getApplicationStatus());
            if (filter.getApplicationDate() != null) {
                builder.addDateRange("applicationDate", filter.getApplicationDate().atStartOfDay(), filter.getApplicationDate().atTime(23, 59, 59));
            }
        }
    }

    @Override
    public Page<ApplicationResponseDTO> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        List<Application> baseApplications = repository.findAllByIsDeletedFalse();

        List<Application> filteredApplications = new ArrayList<>();
        if (filterDTO instanceof ApplicationFilterDTO filter) {
            for (Application application : baseApplications) {
                boolean matches = true;

                // applicationType filtresi
                if (filter.getApplicationType() != null) {
                    matches = application.getApplicationType() != null &&
                            application.getApplicationType().equals(filter.getApplicationType());
                }
                // applicationTitle filtresi
                if (matches && filter.getApplicationTitle() != null && !filter.getApplicationTitle().trim().isEmpty()) {
                    matches = application.getApplicationTitle() != null &&
                            application.getApplicationTitle().toLowerCase().contains(filter.getApplicationTitle().toLowerCase());
                }
                // applicationStatus filtresi
                if (matches && filter.getApplicationStatus() != null && !filter.getApplicationStatus().trim().isEmpty()) {
                    matches = application.getApplicationStatus() != null &&
                            application.getApplicationStatus().toString().equalsIgnoreCase(filter.getApplicationStatus());
                }
                // applicationDate filtresi
                if (matches && filter.getApplicationDate() != null) {
                    if (application.getApplicationDate() != null) {
                        LocalDate entityDate;
                        if (application.getApplicationDate() instanceof java.sql.Date) {
                            entityDate = ((java.sql.Date) application.getApplicationDate()).toLocalDate();
                        } else {
                            entityDate = application.getApplicationDate().toInstant()
                                    .atZone(java.time.ZoneId.systemDefault()).toLocalDate();
                        }
                        matches = entityDate.isEqual(filter.getApplicationDate());
                    } else {
                        matches = false;
                    }
                }

                if (matches) {
                    filteredApplications.add(application);
                }
            }
        } else {
            filteredApplications = baseApplications;
        }

        // Pagination uygula
        int start = (int) paginationRequest.toPageable().getOffset();
        int end = Math.min(start + paginationRequest.toPageable().getPageSize(), filteredApplications.size());
        List<Application> paginatedApplications = start < filteredApplications.size() ?
                filteredApplications.subList(start, end) : new ArrayList<>();

        // DTO'ya çevir
        List<ApplicationResponseDTO> dtoList = new ArrayList<>();
        for (Application application : paginatedApplications) {
            ApplicationResponseDTO dto = mapper.toDto(application);
            setApplicationTypeName(dto, application);
            dtoList.add(dto);
        }

        return new PageImpl<>(dtoList, paginationRequest.toPageable(), filteredApplications.size());
    }

    public void save(Application application) {
        repository.save(application);
    }

    public boolean deleteControl(Long applicationId) {

        Application application =
                applicationRepository.findByIdAndIsDeletedFalse(applicationId)
                        .orElse(null);

        if (application == null) return false;

        return application.getCandidates() == null
                || application.getCandidates().isEmpty();
    }

    @Override
    public boolean delete(Long id) {

        Application application =
                applicationRepository.findByIdAndIsDeletedFalse(id)
                        .orElseThrow(() ->
                                new EntityNotFoundException("Application not found with id: " + id));

        if (!deleteControl(id)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Bu ilana başvuru yapan adaylar bulunduğu için silinemez."
            );
        }
        return super.delete(id);
    }
}