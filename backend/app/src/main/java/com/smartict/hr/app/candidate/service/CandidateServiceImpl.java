package com.smartict.hr.app.candidate.service;

import com.smartict.hr.app.candidate.dto.*;
import com.smartict.hr.app.application.dto.ApplicationAddCandidateRequestDTO;
import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.app.application.service.ApplicationServiceImpl;
import com.smartict.hr.app.application.service.ApplicationTypeServiceImpl;
import com.smartict.hr.app.candidate.dto.CandidateUpdateDTO;
import com.smartict.hr.app.candidate.dto.ChangePasswordRequestDTO;
import com.smartict.hr.app.candidate.dto.ChangePasswordResponseDTO;
import com.smartict.hr.app.candidate.service.MailService;
import com.smartict.hr.app.candidate.exception.DuplicateCandidateException;
import com.smartict.hr.app.evaluation.dto.EvaluationRequest;
import com.smartict.hr.app.evaluation.service.EvaluationServiceImpl;
import com.smartict.hr.app.examAssign.service.ExamAssignServiceImpl;
import com.smartict.hr.app.meetingUsers.service.MeetingUsersServiceImpl;
import com.smartict.hr.app.security.service.UserService;
import com.smartict.hr.base.dto.BaseFilterDTO;
import com.smartict.hr.base.dto.PaginationRequestDTO;
import com.smartict.hr.base.service.BaseServiceImpl;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.mapper.CandidateMapper;
import com.smartict.hr.app.candidate.repository.CandidateRepository;
import com.smartict.hr.common.constant.enums.EnumRole;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;


import java.util.ArrayList;
import java.util.List;
import java.util.Random;


@Service("candidate")
public class CandidateServiceImpl extends BaseServiceImpl<Candidate, CandidateRequestDTO, CandidateResponseDTO> {

    private final UserService userService;
    private final CandidateRepository candidateRepository;
    private final PasswordEncoder passwordEncoder;
    private final EvaluationServiceImpl evaluationService;
    private final ApplicationServiceImpl applicationService;
    private final ApplicationTypeServiceImpl applicationTypeService;
    private final ExamAssignServiceImpl examAssignService;
    private final MeetingUsersServiceImpl meetingUsersService;
    private final MailService mailService;


    public CandidateServiceImpl(CandidateRepository repository,
                                CandidateMapper mapper,
                                UserService userService,
                                CandidateRepository candidateRepository,
                                PasswordEncoder passwordEncoder,
                                @Lazy EvaluationServiceImpl evaluationService,
                                @Lazy ApplicationServiceImpl applicationService,
                                ApplicationTypeServiceImpl applicationTypeService,
                                ExamAssignServiceImpl examAssignService,
                                MeetingUsersServiceImpl meetingUsersService,
                                MailService mailService){
        super(repository, mapper);
        this.userService = userService;
        this.candidateRepository = candidateRepository;
        this.passwordEncoder = passwordEncoder;
        this.evaluationService = evaluationService;
        this.applicationService = applicationService;
        this.applicationTypeService = applicationTypeService;
        this.examAssignService = examAssignService;
        this.meetingUsersService = meetingUsersService;
        this.mailService = mailService;
    }
    private static final int USERNAME_RANDOM_MIN = 10;
    private static final int USERNAME_RANDOM_MAX = 99;
    private static final String NOT_SPECIFIED = "Belirtilmemiş";

    private String generateUniqueUsername(String firstName, String lastName) {
        String baseUsername = firstName.toLowerCase() + lastName.toLowerCase();
        Random random = new Random();
        int randomInt = random.nextInt(USERNAME_RANDOM_MAX - USERNAME_RANDOM_MIN + 1) + USERNAME_RANDOM_MIN;
        while(candidateRepository.existsByUsername(baseUsername + randomInt)) {
            randomInt = random.nextInt(USERNAME_RANDOM_MAX - USERNAME_RANDOM_MIN + 1) + USERNAME_RANDOM_MIN;
        }
        return baseUsername + randomInt;
    }

    @Override
    public CandidateResponseDTO create(CandidateRequestDTO dto) {
        if(isDuplicateCandidate(dto)) {
            throw new DuplicateCandidateException("Bu aday zaten var");
        }
        Candidate candidate = mapper.toEntity(dto);
        candidate.setAccepted(null);
        candidate.setUsername(generateUniqueUsername(candidate.getFirstName(), candidate.getLastName()));
        candidate.setPassword(passwordEncoder.encode("Sm@rtICT" + candidate.getFirstName().toLowerCase()));
        candidate.setRole(EnumRole.ROLE_ADAY);
        Candidate saved = repository.save(candidate);
        //mailService.sendCredentials(candidate.getEmail(), candidate.getUsername(), "Sm@rtICT" +candidate.getFirstName().toLowerCase());

        EvaluationRequest evaluation = new EvaluationRequest();
        evaluation.setId(evaluationService.readAllCount() + 1L);
        evaluation.setTitle("Aday Değerlendirmesi");
        evaluation.setTopic("İşe alım süreci");
        evaluation.setDescription(dto.getFirstName() + " " + dto.getLastName() + " değerlendirmesi...");
        evaluation.setCandidateId(saved.getId());
        evaluationService.create(evaluation);

        ApplicationAddCandidateRequestDTO request = new ApplicationAddCandidateRequestDTO();
        request.setCandidateId(saved.getId());
        request.setApplicationId(dto.getApplicationId());
        applicationService.addCandidateToApplication(request);

        CandidateResponseDTO response = mapper.toDto(saved);
        Application application = applicationService.findById(dto.getApplicationId()).orElse(null);
        if (application != null && application.getApplicationType() != null) {
            String typeName = applicationTypeService.findById(application.getApplicationType()).getTypeName();
            response.setApplicationType(typeName);
        } else {
            response.setApplicationType("Belirtilmemiş");
        }
        return response;
    }
    // Ayni adayin olup olmadigini kontrol eden method
    private boolean isDuplicateCandidate(CandidateRequestDTO dto){
        return (dto.getEmail() != null && candidateRepository.existsByEmail(dto.getEmail().toLowerCase().trim()))
            || (dto.getPhone() != null && candidateRepository.existsByPhone(dto.getPhone()));
    }
    @Override
    public List<CandidateResponseDTO> read(){
        List<Candidate> candidates = candidateRepository.findAll();
        List<CandidateResponseDTO> candidateResponseDTOS = new ArrayList<>();
        for(Candidate candidate : candidates){
            CandidateResponseDTO dto = mapper.toDto(candidate);
            dto.setApplicationType(applicationTypeService.findById(applicationService.findAllByCandidateId(candidate.getId()).getApplicationType()).getTypeName());
            candidateResponseDTOS.add(dto);
        }
        return candidateResponseDTOS;
    }

    public Page<CandidateResponseDTO> readAllWithPagination(Pageable pageable) {
        Page<Candidate> candidatePage = candidateRepository.findAll(pageable);
        List<CandidateResponseDTO> dtoList = new ArrayList<>();
        for (Candidate candidate : candidatePage.getContent()) {
            CandidateResponseDTO dto = mapper.toDto(candidate);
            try {
                Application application = applicationService.findAllByCandidateId(candidate.getId());
                if (application != null && application.getApplicationType() != null) {
                    String typeName = applicationTypeService.findById(application.getApplicationType()).getTypeName();
                    dto.setApplicationType(typeName);
                } else {
                    dto.setApplicationType("Belirtilmemiş");
                }
            } catch (Exception e) {
                dto.setApplicationType("Belirtilmemiş");
            }
            dtoList.add(dto);
        }
        return new PageImpl<>(dtoList, pageable, candidatePage.getTotalElements());
    }

    @Override
    public CandidateResponseDTO read(Long id) {
        Candidate candidate = candidateRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new EntityNotFoundException("Candidate not found"));

        return toDTO(candidate);
    }

    //Otomatik olarak candidate'ın username ve passwordunu oluşturur
    public void assignUser(Long id) {
        Candidate candidate = repository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new EntityNotFoundException("Candidate not found"));

        if(candidate != null) {
            System.out.println("User " + candidate.getUsername() + " already exists");
        } else {
            String password = userService.generateRandomPassword(6);
            System.out.println("Generated plain password: " + password);

            repository.save(candidate);
        }
    }

    @Override
    public boolean softDelete(Long id) {
        Candidate candidate = repository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new EntityNotFoundException("Candidate not found"));

        candidate.setDeleted(true);
        repository.save(candidate);
        return true;
    }

    //Id'sinden candidate'ı döndürür.
    public Candidate findById(Long id) {
        return candidateRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("ID " + id + " ile aday bulunamadı"));
    }

    //Candidate profilini güncelleyen metod
    public Candidate updateProfile(Long id, CandidateUpdateDTO candidateUpdateDTO) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidate not found"));

        candidate.setEmail(candidateUpdateDTO.getEmail());
        candidate.setLastName(candidateUpdateDTO.getLastName());
        candidate.setFirstName(candidateUpdateDTO.getFirstName());
        candidate.setAddress(candidateUpdateDTO.getAddress());
        candidate.setKvkk(candidateUpdateDTO.getKvkk());
        candidate.setPhone(candidateUpdateDTO.getPhone());

        return candidateRepository.save(candidate);
    }

    //Candidate cv'sini güncelleyen metod
    public CandidateResponseDTO updateCandidateCv(long id, String cvUrl) {
        Candidate candidate = candidateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidate not found"));
        candidate.setCvUrl(cvUrl);

        return mapper.toDto(candidateRepository.save(candidate));
    }

    /**
     * Belirtilen adaya ait şifreyi değiştirir.
     *
     * <p>Bu işlem sırasında mevcut şifre doğrulanır, yeni şifre ile onay şifresi
     * eşleşip eşleşmediği kontrol edilir ve şifre güvenlik kriterlerine göre güncellenir.</p>
     *
     * @param candidateId Şifresi değiştirilecek adayın ID bilgisi
     * @param request Kullanıcının mevcut, yeni ve onay şifresini içeren DTO nesnesi
     * @return Şifre değiştirme işleminin sonucunu ve açıklamasını içeren DTO
     */
    public ChangePasswordResponseDTO changePassword(Long candidateId, ChangePasswordRequestDTO request) {
        try {
            // 1. Validate request
            if (!request.getNewPassword().equals(request.getConfirmPassword())) {
                return ChangePasswordResponseDTO.error("New password and confirm password do not match");
            }

            // 2. Find candidate
            Candidate candidate = candidateRepository.findByIdAndIsDeletedFalse(candidateId)
                    .orElseThrow(() -> new EntityNotFoundException("Candidate not found with ID: " + candidateId));

            // 3. Verify current password
            if (!passwordEncoder.matches(request.getCurrentPassword(), candidate.getPassword())) {
                return ChangePasswordResponseDTO.error("Current password is incorrect");
            }

            // 4. Validate new password strength (basic validation)
            if (request.getNewPassword().length() < 6) {
                return ChangePasswordResponseDTO.error("New password must be at least 6 characters long");
            }

            // 5. Update password
            candidate.setPassword(passwordEncoder.encode(request.getNewPassword()));
            candidateRepository.save(candidate);

            // 6. Return success response
            return ChangePasswordResponseDTO.success("Password changed successfully");

        } catch (EntityNotFoundException e) {
            return ChangePasswordResponseDTO.error(e.getMessage());
        } catch (Exception e) {
            return ChangePasswordResponseDTO.error("An error occurred while changing password");
        }
    }

    public ChangePasswordResponseDTO resetPassword(
            Long candidateId,
            ResetPasswordRequestDTO request) {

        // 1. Adayın sistemde var olup olmadığını kontrol et (silinmemiş aday)
        Candidate candidate = candidateRepository.findByIdAndIsDeletedFalse(candidateId)
                .orElseThrow(() ->
                        new EntityNotFoundException("Candidate not found with ID: " + candidateId));

        // 2. Yeni şifre null mı ve minimum uzunlukta mı?
        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            return ChangePasswordResponseDTO.error(
                    "Password must be at least 6 characters long");
        }

        // 3. Yeni şifre ve doğrulama şifresi eşleşiyor mu?
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ChangePasswordResponseDTO.error(
                    "New password and confirm password do not match");
        }

        // 4. Yeni şifreyi encode ederek adayın şifresini resetle
        candidate.setPassword(passwordEncoder.encode(request.getNewPassword()));
        candidateRepository.save(candidate);

        // 5. İşlemin başarıyla tamamlandığını bildir
        return ChangePasswordResponseDTO.success("Password reset successfully");
    }

    public CandidateResponseDTO acceptCandidate(Long candidateId) {
        Candidate candidate = candidateRepository.findByIdAndIsDeletedFalse(candidateId)
                .orElseThrow(() -> new EntityNotFoundException("Candidate not found with ID: " + candidateId));
        candidate.setAccepted(true);
        candidateRepository.save(candidate);

        return toDTO(candidate);
    }

    public CandidateResponseDTO rejectCandidate(Long candidateId) {
        Candidate candidate = candidateRepository.findByIdAndIsDeletedFalse(candidateId)
                .orElseThrow(() -> new EntityNotFoundException("Candidate not found with ID: " + candidateId));
        candidate.setAccepted(false);
        candidateRepository.save(candidate);
        return toDTO(candidate);
    }

    //Candidate'ı ResponseDTO'ya çeviren metod
    public CandidateResponseDTO toDTO(Candidate candidate) {
        CandidateResponseDTO dto = mapper.toDto(candidate);

        try {
            Application application =
                    applicationService.findAllByCandidateId(candidate.getId());

            if (application != null) {
                
                if (application.getApplicationType() != null) {
                    Long typeId = application.getApplicationType();
                    String typeName =
                            applicationTypeService.findById(typeId).getTypeName();

                    dto.setApplicationType(typeName);
                }

                dto.setApplicationTitle(application.getApplicationTitle());
            }

        } catch (Exception e) {
            dto.setApplicationType(null);
            dto.setApplicationTitle(null);
        }

        return dto;
    }


    //Delete metodu ayrıca candidate silindiği zaman application'la olan bağlantısını da siler
    @Override
    @Transactional
    public boolean delete(Long id) {
        if (!candidateRepository.existsById(id)) {
            return false;
        }

        applicationService.deleteCandidateFromApplication(applicationService.findAllByCandidateId(id).getId(), id);
        examAssignService.deleteAllByCandidateId(id);
        meetingUsersService.deleteAllByCandidateId(id);
        evaluationService.deleteAllByCandidateId(id);
        candidateRepository.deleteById(id);
        return true;
    }

    public void save(Candidate cand) {
        candidateRepository.save(cand);
    }

    public CandidateMenuItemCountResponseDTO returnCountOfMenuItems(Long candidateId) {
        CandidateMenuItemCountResponseDTO dto = new CandidateMenuItemCountResponseDTO();
        long exams = examAssignService.countByCandidateId(candidateId);
        long meetings = meetingUsersService.countByUserId(candidateId);
        dto.setExamCount(exams);
        dto.setMeetingCount(meetings);
        return dto;
    }

    @Override
    protected void applyCustomFilters(com.smartict.hr.base.dto.BaseFilterDTO baseFilter, com.smartict.hr.base.util.PredicateBuilder builder) {
        if (baseFilter instanceof CandidateFilterDTO filter) {
            builder.addContains("firstName", filter.getFirstName());
            builder.addContains("lastName", filter.getLastName());
            builder.addContains("email", filter.getEmail());
            builder.addContains("phone", filter.getPhone());
            // applicationType filtresi Application entity üzerinden yapılacak, burada sadece null kontrolü yapıyoruz
            // Gerçek filtreleme findAll metodunda post-processing olarak yapılıyor
        }
    }

    @Override
    public Page<CandidateResponseDTO> findAll(BaseFilterDTO filterDTO, PaginationRequestDTO paginationRequest) {
        Page<CandidateResponseDTO> pageResult = super.findAll(filterDTO, paginationRequest);

        // applicationType filtresini uygula
        if (filterDTO instanceof CandidateFilterDTO filter && filter.getApplicationType() != null && !filter.getApplicationType().trim().isEmpty()) {

            String filterApplicationType = filter.getApplicationType().trim();
            pageResult = new org.springframework.data.domain.PageImpl<>(
                    pageResult.getContent().stream()
                            .filter(dto -> {
                                try {
                                    Application application = applicationService.findAllByCandidateId(dto.getId());
                                    if (application != null && application.getApplicationType() != null) {
                                        String typeName = applicationTypeService.findById(application.getApplicationType()).getTypeName();
                                        return typeName != null && typeName.equalsIgnoreCase(filterApplicationType);
                                    }
                                    return false;
                                } catch (Exception e) {
                                    return false;
                                }
                            })
                            .collect(java.util.stream.Collectors.toList()),
                    pageResult.getPageable(),
                    pageResult.getTotalElements()
            );
        }

        // applicationType'ı DTO'lara ekle
        pageResult.forEach(this::enrichApplicationTypeForDTO);
        return pageResult;
    }

    private void enrichApplicationTypeForDTO(CandidateResponseDTO dto) {
        try {
            Application application = applicationService.findAllByCandidateId(dto.getId());
            if (application != null && application.getApplicationType() != null) {
                dto.setApplicationType(applicationTypeService.findById(application.getApplicationType()).getTypeName());
            } else {
                dto.setApplicationType(NOT_SPECIFIED);
            }
        } catch (Exception e) {
            dto.setApplicationType(NOT_SPECIFIED);
        }
    }

    public CandidateApplicationResponseDTO updateCandidateApplication(
            Long candidateId,
            CandidateApplicationRequestDTO dto) {
        Candidate candidate = getAndUpdateCandidate(candidateId, dto);
        Application application = handleApplicationLink(candidateId, dto);
        updateApplicationFields(application, dto);
        return buildCandidateApplicationResponse(candidate, application);
    }

    private Candidate getAndUpdateCandidate(Long candidateId, CandidateApplicationRequestDTO dto) {
        Candidate candidate = candidateRepository.findByIdAndIsDeletedFalse(candidateId)
                .orElseThrow(() -> new EntityNotFoundException("Candidate not found"));
        if (dto.getFirstName() != null) candidate.setFirstName(dto.getFirstName());
        if (dto.getLastName() != null) candidate.setLastName(dto.getLastName());
        if (dto.getPhone() != null) candidate.setPhone(dto.getPhone());
        if (dto.getAddress() != null) candidate.setAddress(dto.getAddress());
        if (dto.getEmail() != null) candidate.setEmail(dto.getEmail());
        candidateRepository.save(candidate);
        return candidate;
    }

    private Application handleApplicationLink(Long candidateId, CandidateApplicationRequestDTO dto) {
        Application application = applicationService.findAllByCandidateId(candidateId);
        if (dto.getApplicationId() != null && (application == null || !dto.getApplicationId().equals(application.getId()))) {
            if (application != null) {
                applicationService.deleteCandidateFromApplication(application.getId(), candidateId);
            }
            ApplicationAddCandidateRequestDTO addReq = new ApplicationAddCandidateRequestDTO();
            addReq.setCandidateId(candidateId);
            addReq.setApplicationId(dto.getApplicationId());
            applicationService.addCandidateToApplication(addReq);
            application = applicationService.findById(dto.getApplicationId()).orElse(null);
        }
        return application;
    }

    private void updateApplicationFields(Application application, CandidateApplicationRequestDTO dto) {
        if (application != null) {
            if (dto.getApplicationType() != null) {
                application.setApplicationType(dto.getApplicationType());
            }
            if (dto.getApplicationId() == null && dto.getApplicationTitle() != null) {
                application.setApplicationTitle(dto.getApplicationTitle());
            }
            applicationService.save(application);
        }
    }

    private CandidateApplicationResponseDTO buildCandidateApplicationResponse(Candidate candidate, Application application) {
        CandidateApplicationResponseDTO response = new CandidateApplicationResponseDTO();
        response.setId(candidate.getId());
        response.setCreated_at(candidate.getCreated_at());
        response.setUpdated_at(candidate.getUpdated_at());
        response.setFirstName(candidate.getFirstName());
        response.setLastName(candidate.getLastName());
        response.setPhone(candidate.getPhone());
        response.setEmail(candidate.getEmail());
        response.setAddress(candidate.getAddress());
        response.setCvUrl(candidate.getCvUrl());
        response.setKvkk(candidate.getKvkk());
        if (application != null) {
            response.setApplicationType(application.getApplicationType());
            response.setApplicationTitle(application.getApplicationTitle());
        } else {
            response.setApplicationType(null);
            response.setApplicationTitle(null);
        }

        return response;
    }
}
