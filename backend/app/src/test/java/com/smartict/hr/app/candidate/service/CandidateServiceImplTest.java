package com.smartict.hr.app.candidate.service;

import com.smartict.hr.app.application.dto.ApplicationAddCandidateRequestDTO;
import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.app.application.entity.ApplicationType;
import com.smartict.hr.app.application.service.ApplicationServiceImpl;
import com.smartict.hr.app.application.service.ApplicationTypeServiceImpl;
import com.smartict.hr.app.candidate.dto.*;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.exception.DuplicateCandidateException;
import com.smartict.hr.app.candidate.mapper.CandidateMapper;
import com.smartict.hr.app.candidate.repository.CandidateRepository;
import com.smartict.hr.app.candidateAnswer.mapper.CandidateAnswerMapper;
import com.smartict.hr.app.evaluation.dto.EvaluationRequest;
import com.smartict.hr.app.evaluation.service.EvaluationServiceImpl;
import com.smartict.hr.app.examAssign.service.ExamAssignServiceImpl;
import com.smartict.hr.app.meetingUsers.service.MeetingUsersServiceImpl;
import com.smartict.hr.app.questiontopic.mapper.QuestionTopicMapper;
import com.smartict.hr.app.security.service.UserService;
import com.smartict.hr.base.mapper.BaseMapper;
import com.smartict.hr.base.repository.BaseRepository;
import com.smartict.hr.common.constant.enums.EnumRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockedStatic;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.quality.Strictness;
import org.mockito.junit.jupiter.MockitoSettings;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CandidateServiceImplTest {

    @Mock
    private CandidateRepository candidateRepository;

    @Mock
    private CandidateMapper candidateMapper;

    @Mock
    private UserService userService;

    @Mock
    private ApplicationType applicationType;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private BaseMapper baseMapper;

    @Mock
    private MailService mailService;

    @Mock
    private EvaluationServiceImpl evaluationService;

    @Mock
    private ApplicationServiceImpl applicationService;

    @Mock
    private CandidateUpdateDTO candidateUpdateDTO;

    @Mock
    private ApplicationTypeServiceImpl applicationTypeService;

    @Mock
    private BaseRepository repository;

    @Mock
    private ExamAssignServiceImpl examAssignService;

    @Mock
    private MeetingUsersServiceImpl meetingUsersService;



    @InjectMocks
    private CandidateServiceImpl candidateService;

    private CandidateRequestDTO candidateRequestDTO;
    private Candidate candidateEntity;
    private Candidate savedCandidate;
    private CandidateResponseDTO candidateResponseDTO;
    private Application application;

    @BeforeEach
    void setUp() {
        // Setup test data
        candidateRequestDTO = new CandidateRequestDTO();
        candidateRequestDTO.setFirstName("Mehmet");
        candidateRequestDTO.setLastName("Yilmaz");
        candidateRequestDTO.setEmail("mehmety@gmail.com");
        candidateRequestDTO.setPhone("05324566982");
        candidateRequestDTO.setApplicationId(1L);

        candidateEntity = new Candidate();
        candidateEntity.setFirstName("Mehmet");
        candidateEntity.setLastName("Yilmaz");
        candidateEntity.setEmail("mehmety@example.com");
        candidateEntity.setPhone("05324566982");

        savedCandidate = new Candidate();
        savedCandidate.setId(1L);
        savedCandidate.setFirstName("Mehmet");
        savedCandidate.setLastName("Yilmaz");
        savedCandidate.setEmail("mehmety@gmail.com");
        savedCandidate.setPhone("05324566982");
        savedCandidate.setUsername("mehmetyilmaz15");
        savedCandidate.setPassword("encodedPassword");
        savedCandidate.setRole(EnumRole.ROLE_ADAY);

        candidateResponseDTO = new CandidateResponseDTO();
        candidateResponseDTO.setId(1L);
        candidateResponseDTO.setFirstName("Mehmet");
        candidateResponseDTO.setLastName("Yilmaz");
        candidateResponseDTO.setEmail("mehmety@gmail.com");
        candidateResponseDTO.setApplicationType("Software Developer");

        application = new Application();
        application.setId(1L);
        application.setApplicationType(1L);

        applicationType.setId(1L);
        applicationType.setTypeName("Software Developer");
        when(applicationType.getTypeName()).thenReturn("Software Developer");
    }

    @Test
    void create_ShouldCreateCandidateSuccessfully_WhenValidDataProvided() {
        // Given
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateRepository.existsByPhone(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);
        when(candidateRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(0);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        CandidateResponseDTO result = candidateService.create(candidateRequestDTO);

        // Then
        assertNotNull(result);
        assertEquals("Mehmet", result.getFirstName());
        assertEquals("Yilmaz", result.getLastName());
        assertEquals("mehmety@gmail.com", result.getEmail());
        assertEquals("Software Developer", result.getApplicationType());

        // Verify interactions
        verify(candidateRepository).existsByEmail("mehmety@gmail.com");
        verify(candidateRepository).existsByPhone("05324566982");
        verify(candidateMapper).toEntity(candidateRequestDTO);
        verify(passwordEncoder).encode("Sm@rtICTmehmet");
        verify(candidateRepository).save(any(Candidate.class));
        verify(evaluationService).create(any(EvaluationRequest.class));
        verify(applicationService).addCandidateToApplication(any(ApplicationAddCandidateRequestDTO.class));
    }

    @Test
    void create_ShouldThrowDuplicateCandidateException_WhenEmailAlreadyExists() {
        // Given
        when(candidateRepository.existsByEmail("mehmety@gmail.com")).thenReturn(true);

        // When & Then
        DuplicateCandidateException exception = assertThrows(
                DuplicateCandidateException.class,
                () -> candidateService.create(candidateRequestDTO)
        );

        assertEquals("Bu aday zaten var", exception.getMessage());

        // Verify that save was not called
        verify(candidateRepository, never()).save(any(Candidate.class));
    }

    @Test
    void create_ShouldThrowDuplicateCandidateException_WhenPhoneAlreadyExists() {
        // Given
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateRepository.existsByPhone("05324566982")).thenReturn(true);

        // When & Then
        DuplicateCandidateException exception = assertThrows(
                DuplicateCandidateException.class,
                () -> candidateService.create(candidateRequestDTO)
        );

        assertEquals("Bu aday zaten var", exception.getMessage());

        // Verify that save was not called
        verify(candidateRepository, never()).save(any(Candidate.class));
    }

    @Test
    void create_ShouldGenerateUniqueUsername_WhenUsernameExists() {
        // Given
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateRepository.existsByPhone(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);

        // Mock username collision scenario - use anyString() to handle random numbers
        when(candidateRepository.existsByUsername(anyString()))
                .thenReturn(true)  // First few calls return true (collision)
                .thenReturn(true)
                .thenReturn(false); // Eventually return false (unique username found)

        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(0);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        CandidateResponseDTO result = candidateService.create(candidateRequestDTO);

        // Then
        assertNotNull(result);

        // Verify username generation was attempted multiple times
        verify(candidateRepository, atLeast(2)).existsByUsername(anyString());
    }

    @Test
    void create_ShouldSetCorrectCandidateProperties() {
        // Given
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateRepository.existsByPhone(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);
        when(candidateRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(0);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        candidateService.create(candidateRequestDTO);

        // Then - Capture the candidate that was saved
        ArgumentCaptor<Candidate> candidateCaptor = ArgumentCaptor.forClass(Candidate.class);
        verify(candidateRepository).save(candidateCaptor.capture());

        Candidate capturedCandidate = candidateCaptor.getValue();
        assertNotNull(capturedCandidate.getUsername());
        assertTrue(capturedCandidate.getUsername().startsWith("mehmetyilmaz"));
        assertEquals("encodedPassword", capturedCandidate.getPassword());
        assertEquals(EnumRole.ROLE_ADAY, capturedCandidate.getRole());
    }

    @Test
    void create_ShouldCreateEvaluationWithCorrectData() {
        // Given
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateRepository.existsByPhone(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);
        when(candidateRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(5);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        candidateService.create(candidateRequestDTO);

        // Then - Capture the evaluation request
        ArgumentCaptor<EvaluationRequest> evaluationCaptor = ArgumentCaptor.forClass(EvaluationRequest.class);
        verify(evaluationService).create(evaluationCaptor.capture());

        EvaluationRequest capturedEvaluation = evaluationCaptor.getValue();
        assertEquals(6L, capturedEvaluation.getId());
        assertEquals("Aday Değerlendirmesi", capturedEvaluation.getTitle());
        assertEquals("İşe alım süreci", capturedEvaluation.getTopic());
        assertEquals("Mehmet Yilmaz değerlendirmesi...", capturedEvaluation.getDescription());
        assertEquals(1L, capturedEvaluation.getCandidateId());
    }

    @Test
    void create_ShouldLinkCandidateToApplication() {
        // Given
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateRepository.existsByPhone(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);
        when(candidateRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(0);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        candidateService.create(candidateRequestDTO);

        // Then - Capture the application request
        ArgumentCaptor<ApplicationAddCandidateRequestDTO> applicationCaptor =
                ArgumentCaptor.forClass(ApplicationAddCandidateRequestDTO.class);
        verify(applicationService).addCandidateToApplication(applicationCaptor.capture());

        ApplicationAddCandidateRequestDTO capturedRequest = applicationCaptor.getValue();
        assertEquals(1L, capturedRequest.getCandidateId());
        assertEquals(1L, capturedRequest.getApplicationId());
    }

    @Test
    void create_ShouldHandleNullEmailGracefully() {
        // Given
        candidateRequestDTO.setEmail(null);
        when(candidateRepository.existsByPhone(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);
        when(candidateRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(0);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        CandidateResponseDTO result = candidateService.create(candidateRequestDTO);

        // Then
        assertNotNull(result);
        verify(candidateRepository, never()).existsByEmail(anyString());
        verify(candidateRepository).existsByPhone("05324566982");
    }

    @Test
    void create_ShouldHandleNullPhoneGracefully() {
        // Given
        candidateRequestDTO.setPhone(null);
        when(candidateRepository.existsByEmail(anyString())).thenReturn(false);
        when(candidateMapper.toEntity(candidateRequestDTO)).thenReturn(candidateEntity);
        when(candidateRepository.existsByUsername(anyString())).thenReturn(false);
        when(passwordEncoder.encode("Sm@rtICTmehmet")).thenReturn("encodedPassword");
        when(candidateRepository.save(any(Candidate.class))).thenReturn(savedCandidate);
        when(evaluationService.readAllCount()).thenReturn(0);
        when(applicationService.findById(1L)).thenReturn(Optional.of(application));
        when(applicationTypeService.findById(1L)).thenReturn(applicationType);
        when(candidateMapper.toDto(savedCandidate)).thenReturn(candidateResponseDTO);

        // When
        CandidateResponseDTO result = candidateService.create(candidateRequestDTO);

        // Then
        assertNotNull(result);
        verify(candidateRepository).existsByEmail("mehmety@gmail.com");
        verify(candidateRepository, never()).existsByPhone(anyString());
    }

    @Test
    @DisplayName("Reads candidates successfully")
    void testRead(){
        // Create test data
        Candidate candidate1 = new Candidate();
        candidate1.setId(1L);
        Candidate candidate2 = new Candidate();
        candidate2.setId(2L);
        List<Candidate> candidates = List.of(candidate1, candidate2);

        Application app1 = new Application();
        app1.setApplicationType(100L);
        Application app2 = new Application();
        app2.setApplicationType(200L);

        ApplicationType appType1 = new ApplicationType();
        appType1.setTypeName("Type1");
        ApplicationType appType2 = new ApplicationType();
        appType2.setTypeName("Type2");

        CandidateResponseDTO dto1 = new CandidateResponseDTO();
        CandidateResponseDTO dto2 = new CandidateResponseDTO();

        dto1.setId(1L);
        
        dto2.setId(2L);

        // Mock repository calls
        when(candidateRepository.findAll()).thenReturn(candidates);
        when(applicationService.findAllByCandidateId(1L)).thenReturn(app1);
        when(applicationService.findAllByCandidateId(2L)).thenReturn(app2);
        when(applicationTypeService.findById(100L)).thenReturn(appType1);
        when(applicationTypeService.findById(200L)).thenReturn(appType2);
        when(candidateMapper.toDto(candidate1)).thenReturn(dto1);
        when(candidateMapper.toDto(candidate2)).thenReturn(dto2);

        // Execute method
        List<CandidateResponseDTO> result = candidateService.read();

        // Verify interactions and assertions
        verify(candidateRepository, times(1)).findAll();
        verify(applicationService, times(1)).findAllByCandidateId(1L);
        verify(applicationService, times(1)).findAllByCandidateId(2L);
        verify(applicationTypeService, times(1)).findById(100L);
        verify(applicationTypeService, times(1)).findById(200L);

        assertEquals(2, result.size());
        assertEquals("Type1", dto1.getApplicationType());
        assertEquals("Type2", dto2.getApplicationType());


    }

    @Test
    @DisplayName("Finds by id successfully")
    void testFindById(){

        when(candidateRepository.findById(anyLong())).thenReturn(Optional.of(candidateEntity));

        Candidate result=candidateService.findById(1L);
        assertNotNull(result);
        assertEquals(candidateEntity.getId(), result.getId());
        verify(candidateRepository, times(1)).findById(anyLong());

    }

    @Test
    @DisplayName("Updates candidate profile successfully")
    void testUpdateProfile(){
        Candidate candidate1 = new Candidate();
        candidate1.setId(1L);

        CandidateUpdateDTO candidateUpdateDTO = new CandidateUpdateDTO();
        candidateUpdateDTO.setAddress("New Address");
        candidateUpdateDTO.setEmail("Mehmet.YilmazNew@gmail.com");
        candidateUpdateDTO.setFirstName("MehmetNew");
        candidateUpdateDTO.setLastName("YilmazNew");
        candidateUpdateDTO.setPhone("05324566982");

        when(candidateRepository.findById(anyLong())).thenReturn(Optional.of(candidate1));
        when(candidateRepository.save(any(Candidate.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Candidate result = candidateService.updateProfile(1L, candidateUpdateDTO);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("New Address", result.getAddress());
        assertEquals("Mehmet.YilmazNew@gmail.com", result.getEmail());
        assertEquals("MehmetNew", result.getFirstName());
        assertEquals("YilmazNew", result.getLastName());
        assertEquals("05324566982", result.getPhone());

        verify(candidateRepository, times(1)).findById(anyLong());
        verify(candidateRepository, times(1)).save(any(Candidate.class));

    }

    @Test
    @DisplayName("Updates candidate cv successfully")
    void testUpdateCandidateCV(){// given
        long candidateId = 1L;
        String newCvUrl = "http://example.com/newcv.pdf";

        Candidate candidate = new Candidate();
        candidate.setId(candidateId);
        candidate.setFirstName("Mehmet");
        candidate.setLastName("Yilmaz");
        candidate.setEmail("Mehmet.Yilmaz@gmail.com");
        candidate.setPhone("05324566982");
        candidate.setAddress("Some Address");

        CandidateResponseDTO responseDTO = new CandidateResponseDTO();
        responseDTO.setFirstName("Mehmet");
        responseDTO.setLastName("Yilmaz");
        responseDTO.setEmail("Mehmet.Yilmaz@gmail.com");
        responseDTO.setPhone("05324566982");
        responseDTO.setAddress("Some Address");

        when(candidateRepository.findById(candidateId)).thenReturn(Optional.of(candidate));
        when(candidateRepository.save(any(Candidate.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(candidateMapper.toDto(any(Candidate.class))).thenReturn(responseDTO);

        CandidateResponseDTO result = candidateService.updateCandidateCv(candidateId, newCvUrl);

        // ✅ assert DTO fields (cvUrl is intentionally hidden)
        assertNotNull(result);
        assertEquals("Mehmet", result.getFirstName());
        assertEquals("Yilmaz", result.getLastName());
        assertEquals("Mehmet.Yilmaz@gmail.com", result.getEmail());
        assertEquals("05324566982", result.getPhone());
        assertEquals("Some Address", result.getAddress());

        //  capture the entity saved to the repository to check cvUrl
        ArgumentCaptor<Candidate> captor = ArgumentCaptor.forClass(Candidate.class);
        verify(candidateRepository).save(captor.capture());
        Candidate savedCandidate = captor.getValue();
        assertEquals(newCvUrl, savedCandidate.getCvUrl());

        verify(candidateMapper).toDto(any(Candidate.class));
    }

    @Test
    @DisplayName("Maps candidate to DTO with application type successfully")
    void testToDTO_WithApplicationType() {
        Candidate candidate = new Candidate();
        candidate.setId(1L);
        candidate.setFirstName("Mehmet");

        CandidateResponseDTO responseDTO = new CandidateResponseDTO();
        responseDTO.setFirstName("Mehmet");

        Application application = new Application();
        application.setApplicationType(100L);

        ApplicationType appType = new ApplicationType();
        appType.setId(100L);
        appType.setTypeName("Internship");

        when(candidateMapper.toDto(candidate)).thenReturn(responseDTO);
        when(applicationService.findAllByCandidateId(candidate.getId())).thenReturn(application);
        when(applicationTypeService.findById(100L)).thenReturn(appType);

        CandidateResponseDTO result = candidateService.toDTO(candidate);

        assertNotNull(result);
        assertEquals("Mehmet", result.getFirstName());
        assertEquals("Internship", result.getApplicationType());

        verify(candidateMapper).toDto(candidate);
        verify(applicationService).findAllByCandidateId(1L);
        verify(applicationTypeService).findById(100L);
    }

    @Test
    @DisplayName("Returns error when new password and confirm password do not match")
    void testChangePassword_PasswordMismatch() {
        ChangePasswordRequestDTO request = new ChangePasswordRequestDTO();
        request.setCurrentPassword("oldPass");
        request.setNewPassword("newPass");
        request.setConfirmPassword("wrongConfirm");

        ChangePasswordResponseDTO result = candidateService.changePassword(1L, request);

        assertNotNull(result);
        assertEquals("New password and confirm password do not match", result.getMessage());
    }

    @Test
    @DisplayName("Returns error when candidate is not found")
    void testChangePassword_CandidateNotFound() {
        ChangePasswordRequestDTO request = new ChangePasswordRequestDTO();
        request.setNewPassword("newPass123");
        request.setConfirmPassword("newPass123");
        request.setCurrentPassword("oldPass");

        when(candidateRepository.findByIdAndIsDeletedFalse(1L))
                .thenReturn(Optional.empty());

        ChangePasswordResponseDTO result = candidateService.changePassword(1L, request);

        assertNotNull(result);
        assertTrue(result.getMessage().contains("Candidate not found"));
    }
    @Test
    @DisplayName("Returns error when current password is incorrect")
    void testChangePassword_CurrentPasswordIncorrect() {
        Candidate candidate = new Candidate();
        candidate.setId(1L);
        candidate.setPassword("encodedOldPass");

        ChangePasswordRequestDTO request = new ChangePasswordRequestDTO();
        request.setCurrentPassword("wrongOldPass");
        request.setNewPassword("newPass123");
        request.setConfirmPassword("newPass123");

        when(candidateRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(candidate));
        when(passwordEncoder.matches("wrongOldPass", "encodedOldPass")).thenReturn(false);

        ChangePasswordResponseDTO result = candidateService.changePassword(1L, request);

        assertNotNull(result);
        assertEquals("Current password is incorrect", result.getMessage());
    }
    @Test
    @DisplayName("Returns error when new password is too short")
    void testChangePassword_NewPasswordTooShort() {
        Candidate candidate = new Candidate();
        candidate.setId(1L);
        candidate.setPassword("encodedOldPass");

        ChangePasswordRequestDTO request = new ChangePasswordRequestDTO();
        request.setCurrentPassword("oldPass");
        request.setNewPassword("123"); // too short
        request.setConfirmPassword("123");

        when(candidateRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(candidate));
        when(passwordEncoder.matches("oldPass", "encodedOldPass")).thenReturn(true);

        ChangePasswordResponseDTO result = candidateService.changePassword(1L, request);

        assertNotNull(result);
        assertEquals("New password must be at least 6 characters long", result.getMessage());
    }
    @Test
    @DisplayName("Successfully changes password")
    void testChangePassword_Success() {
        Candidate candidate = new Candidate();
        candidate.setId(1L);
        candidate.setPassword("encodedOldPass");

        ChangePasswordRequestDTO request = new ChangePasswordRequestDTO();
        request.setCurrentPassword("oldPass");
        request.setNewPassword("newPass123");
        request.setConfirmPassword("newPass123");

        when(candidateRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(candidate));
        when(passwordEncoder.matches("oldPass", "encodedOldPass")).thenReturn(true);
        when(passwordEncoder.encode("newPass123")).thenReturn("encodedNewPass");

        ChangePasswordResponseDTO result = candidateService.changePassword(1L, request);

        assertNotNull(result);
        assertEquals("Password changed successfully", result.getMessage());
        verify(candidateRepository).save(candidate);
        assertEquals("encodedNewPass", candidate.getPassword());
    }



    @Test
    @DisplayName("Maps candidate to DTO with application but null applicationType")
    void testToDTO_WithApplicationTypeNull() {
        Candidate candidate = new Candidate();
        candidate.setId(2L);

        CandidateResponseDTO responseDTO = new CandidateResponseDTO();

        Application application = new Application(); // applicationType is null

        when(candidateMapper.toDto(candidate)).thenReturn(responseDTO);
        when(applicationService.findAllByCandidateId(candidate.getId())).thenReturn(application);

        CandidateResponseDTO result = candidateService.toDTO(candidate);

        assertEquals("Belirtilmemiş", result.getApplicationType());
    }



    @Test
    @DisplayName("Deletes candidate successfully")
    void testDeleteCandidate(){
        Long candidateId = 1L;

        Candidate candidate = new Candidate();
        candidate.setId(candidateId);

        Application application = new Application();
        application.setId(10L);

        when(candidateRepository.findById(candidateId)).thenReturn(Optional.of(candidate));
        when(applicationService.findAllByCandidateId(candidateId)).thenReturn(application);

        boolean result = candidateService.delete(candidateId);

        assertTrue(result);

        verify(candidateRepository, times(2)).findById(candidateId);
        verify(candidateRepository, times(1)).delete(candidate);
        verify(applicationService, times(1)).findAllByCandidateId(candidateId);
        verify(applicationService, times(1)).deleteCandidateFromApplication(application.getId(), candidateId);
    }

    @Test
    @DisplayName("Returns false when candidate Yilmazs not exist")
    void testDeleteCandidate_NotFound() {
        Long candidateId = 99L;

        when(candidateRepository.findById(candidateId)).thenReturn(Optional.empty());

        boolean result = candidateService.delete(candidateId);

        assertFalse(result);

        verify(candidateRepository, times(1)).findById(candidateId);
        verify(candidateRepository, never()).delete(any());
        verify(applicationService, never()).findAllByCandidateId(anyLong());
        verify(applicationService, never()).deleteCandidateFromApplication(anyLong(), anyLong());
    }

    @Test
    @DisplayName("Saves candidate successfully")
    void testSaveCandidate() {
        Candidate candidate = new Candidate();
        candidate.setId(1L);
        candidate.setFirstName("Mehmet");
        candidate.setLastName("Yilmaz");

        candidateService.save(candidate);

        verify(candidateRepository, times(1)).save(candidate);
    }

    @Test
    @DisplayName("Returns correct count of menu items for candidate")
    void testReturnCountOfMenuItems() {
        Long candidateId = 1L;

        when(examAssignService.countByCandidateId(candidateId)).thenReturn(3L);
        when(meetingUsersService.countByUserId(candidateId)).thenReturn(2L);

        CandidateMenuItemCountResponseDTO result = candidateService.returnCountOfMenuItems(candidateId);

        assertNotNull(result);
        assertEquals(3L, result.getExamCount());
        assertEquals(2L, result.getMeetingCount());

        verify(examAssignService, times(1)).countByCandidateId(candidateId);
        verify(meetingUsersService, times(1)).countByUserId(candidateId);
    }

    @Test
    @DisplayName("Returns zero counts when no exams or meetings exist")
    void testReturnCountOfMenuItems_Empty() {
        Long candidateId = 2L;

        when(examAssignService.countByCandidateId(candidateId)).thenReturn(0L);
        when(meetingUsersService.countByUserId(candidateId)).thenReturn(0L);

        CandidateMenuItemCountResponseDTO result = candidateService.returnCountOfMenuItems(candidateId);

        assertNotNull(result);
        assertEquals(0L, result.getExamCount());
        assertEquals(0L, result.getMeetingCount());
    }

}
