package com.smartict.hr.app.application.service;

import com.smartict.hr.app.application.constant.ApplicationStatusEnum;
import com.smartict.hr.app.application.dto.*;
import com.smartict.hr.app.application.entity.Application;
import com.smartict.hr.app.application.entity.ApplicationType;
import com.smartict.hr.app.application.mapper.ApplicationMapper;
import com.smartict.hr.app.application.repository.ApplicationRepository;
import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.security.repository.UserRepository;
import org.assertj.core.api.Assert;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.*;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;


@ExtendWith(MockitoExtension.class)
class ApplicationServiceImplTest {
    @Mock
    ApplicationRepository applicationRepository;

    @Mock
    UserRepository userRepository;

    @Mock
    ApplicationTypeServiceImpl applicationTypeServiceImpl;

    @Mock
    ApplicationMapper mapper;

    @InjectMocks
    ApplicationServiceImpl applicationService;

    @Mock
    CandidateServiceImpl candidateServiceImpl;

    private Application testApplication;
    private ApplicationRequestDTO testRequestDTO;
    private ApplicationResponseDTO testResponseDTO;
    private ApplicationTypeResponseDTO testApplicationType;

    @BeforeEach
    void setUp() {
        testApplication = new Application();
        testApplication.setId(1L);
        testApplication.setApplicationTitle("Test Application");
        testApplication.setApplicationDate(Date.from(LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant()));
        testApplication.setApplicationStatus(ApplicationStatusEnum.ACIK);
        testApplication.setApplicationDetails("Test details");
        testApplication.setApplicationType(1L);
        testApplication.setCandidates(Arrays.asList(1L, 2L));
        testApplication.setCreated_at(LocalDateTime.now());
        testApplication.setUpdated_at(LocalDateTime.now());
        testApplication.setCreated_by("test_user");
        testApplication.setUpdated_by("test_user");
        testApplication.setVersion(1);

        testRequestDTO = new ApplicationRequestDTO();
        testRequestDTO.setId(1L);
        testRequestDTO.setApplicationTitle("Test Application");
        testRequestDTO.setApplicationDate(Date.from(LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant()));
        testRequestDTO.setApplicationStatus(ApplicationStatusEnum.ACIK);
        testRequestDTO.setApplicationDetails("Test details");
        testRequestDTO.setApplicationType(1L);
        testRequestDTO.setCandidates(Arrays.asList(1L, 2L));

        testResponseDTO = new ApplicationResponseDTO();
        testResponseDTO.setId(1L);
        testResponseDTO.setApplicationTitle("Test Application");
        testResponseDTO.setApplicationDate(Date.from(LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant()));
        testResponseDTO.setApplicationStatus(ApplicationStatusEnum.ACIK);
        testResponseDTO.setApplicationDetails("Test details");
        testResponseDTO.setApplicationType("Software Developer");

        ApplicationType applicationTypeEntity = new ApplicationType();
        applicationTypeEntity.setId(1L);
        applicationTypeEntity.setTypeName("Software Developer");
    }

    @Test
    @DisplayName("Should create application successfully")
    void testCreateApplicationSuccessfully() {
        // Create a mocked ApplicationType
        ApplicationType applicationTypeEntity = new ApplicationType();
        applicationTypeEntity.setId(1L);
        applicationTypeEntity.setTypeName("Software Developer");

        // Mock behavior
        when(mapper.toEntity(testRequestDTO)).thenReturn(testApplication);
        when(applicationRepository.save(testApplication)).thenReturn(testApplication);
        when(mapper.toDto(testApplication)).thenReturn(testResponseDTO);
        when(applicationTypeServiceImpl.findById(1L)).thenReturn(applicationTypeEntity); // <- correct

        // Execute
        ApplicationResponseDTO result = applicationService.create(testRequestDTO);

        // Assertions
        assertThat(result).isNotNull();
        assertThat(result.getApplicationTitle()).isEqualTo("Test Application");
        assertThat(result.getApplicationType()).isEqualTo("Software Developer");

        // Verify interactions
        verify(mapper).toEntity(testRequestDTO);
        verify(applicationRepository).save(testApplication);
        verify(mapper).toDto(testApplication);
        verify(applicationTypeServiceImpl).findById(1L);
    }

    @Test
    @DisplayName("Should update application successfully")
    void testUpdateApplicationSuccessfully() {
        // Existing application
        Application existingApplication = new Application();
        existingApplication.setId(1L);
        existingApplication.setApplicationTitle("Old Title");
        existingApplication.setApplicationDate(Date.from(LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant()));
        existingApplication.setApplicationStatus(ApplicationStatusEnum.ACIK);
        existingApplication.setApplicationDetails("Old details");
        existingApplication.setApplicationType(1L);
        existingApplication.setCandidates(Arrays.asList(1L, 2L));

        // Mock repository findById
        when(applicationRepository.findById(1L)).thenReturn(Optional.of(existingApplication));
        // Mock repository save
        when(applicationRepository.save(existingApplication)).thenReturn(existingApplication);

        // Mock ApplicationTypeService
        ApplicationType applicationTypeEntity = new ApplicationType();
        applicationTypeEntity.setId(1L);
        applicationTypeEntity.setTypeName("Software Developer");
        when(applicationTypeServiceImpl.findById(1L)).thenReturn(applicationTypeEntity);

        // Mock mapper
        ApplicationResponseDTO responseDTO = new ApplicationResponseDTO();
        responseDTO.setId(1L);
        responseDTO.setApplicationTitle("Updated Title");
        responseDTO.setApplicationDate(Date.from(LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant()));
        responseDTO.setApplicationType("Software Developer");
        responseDTO.setApplicationStatus(ApplicationStatusEnum.KAPATILDI);
        responseDTO.setApplicationDetails("Updated details");
        when(mapper.toDto(existingApplication)).thenReturn(responseDTO);

        // Update DTO
        ApplicationRequestDTO updateDTO = new ApplicationRequestDTO();
        updateDTO.setId(1L);
        updateDTO.setApplicationTitle("Updated Title");
        updateDTO.setApplicationDetails("Updated details");
        updateDTO.setApplicationStatus(ApplicationStatusEnum.KAPATILDI);
        updateDTO.setApplicationType(1L);
        updateDTO.setCandidates(Arrays.asList(1L, 2L));

        // Execute update
        ApplicationResponseDTO result = applicationService.update(updateDTO);

        // Assertions
        assertThat(result).isNotNull();
        assertThat(result.getApplicationType()).isEqualTo("Software Developer");
        assertThat(result.getApplicationTitle()).isEqualTo("Updated Title");
        assertThat(result.getApplicationStatus()).isEqualTo(ApplicationStatusEnum.KAPATILDI);

        // Verify interactions
        verify(applicationRepository).findById(1L);
        verify(applicationRepository).save(existingApplication);
        verify(mapper).toDto(existingApplication);
        verify(applicationTypeServiceImpl).findById(1L);
    }

    @Test
    @DisplayName("Should return list of non-deleted applications with type names")
    void testReturnListOfNonDeletedApplications() {
        // Arrange
        // Create mock applications with applicationType values that match what your code will use
        Application application1 = new Application();
        application1.setId(1L);
        application1.setApplicationType(2L); // Changed to match what your code expects
        application1.setDeleted(false);

        Application application2 = new Application();
        application2.setId(2L);
        application2.setApplicationType(2L); // Changed to match what your code expects
        application2.setDeleted(false);

        List<Application> mockApplications = Arrays.asList(application1, application2);

        // Mock the repository to return the applications
        when(applicationRepository.findAllByIsDeletedFalse()).thenReturn(mockApplications);

        // Create mock application type
        ApplicationType applicationType = new ApplicationType();
        applicationType.setId(2L); // Match the ID your code will request
        applicationType.setTypeName("Software Developer");

        // Mock the applicationTypeService to return the type
        when(applicationTypeServiceImpl.findById(2L)).thenReturn(applicationType);

        // Create mock response DTOs
        ApplicationResponseDTO responseDTO1 = new ApplicationResponseDTO();
        responseDTO1.setId(1L);
        responseDTO1.setApplicationType("Software Developer");

        ApplicationResponseDTO responseDTO2 = new ApplicationResponseDTO();
        responseDTO2.setId(2L);
        responseDTO2.setApplicationType("Software Developer");

        // Mock the mapper to return DTOs
        when(mapper.toDto(application1)).thenReturn(responseDTO1);
        when(mapper.toDto(application2)).thenReturn(responseDTO2);

        // Act
        List<ApplicationResponseDTO> result = applicationService.read();

        // Assert
        assertThat(result).isNotNull();
        assertEquals(2, result.size());

        // Verify the first application
        assertThat(result.get(0).getId()).isEqualTo(1L);
        assertThat(result.get(0).getApplicationType()).isEqualTo("Software Developer");

        // Verify the second application
        assertThat(result.get(1).getId()).isEqualTo(2L);
        assertThat(result.get(1).getApplicationType()).isEqualTo("Software Developer");

        // Verify interactions
        verify(applicationRepository).findAllByIsDeletedFalse();
        verify(applicationTypeServiceImpl, times(2)).findById(2L); // Called twice with same argument
        verify(mapper).toDto(application1);
        verify(mapper).toDto(application2);
    }

   @Test
    @DisplayName("Found all by candidate ids successfully")
    void testReturnFoundAllByCandidateIds() {
        //Arrange
        Long candidateId = 1L;

        Application application1 = new Application();
        application1.setId(1L);
        application1.setApplicationType(2L);


        Application application2 = new Application();
        application2.setId(2L);
        application2.setApplicationType(3L);
        List<Application> mockApplications=Arrays.asList(application1, application2);

        when(applicationRepository.findByCandidatesContaining(1L)).thenReturn(mockApplications);

        //Act
        Application result=applicationService.findAllByCandidateId(1L);

        assertThat(result).isNotNull();
       assertThat(result.getId()).isEqualTo(1L);
       assertThat(result.getApplicationType()).isEqualTo(2L);

       // Verify the repository interaction
       verify(applicationRepository).findByCandidatesContaining(candidateId);
    }

    @Test
    @DisplayName("Deleted a candidate from an application successfully")
    void testDeleteCandidateFromApplication() {
        // Arrange: Set up test data and mocks
        Long applicationId = 1L;
        Long candidateId = 100L;

        Application application = new Application();
        application.setId(applicationId);
        List<Long> candidates=new ArrayList<>(Arrays.asList(100L,200L,300L));
        application.setCandidates(candidates);

        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
        when(applicationRepository.save(any(Application.class))).thenReturn(application);

        // Act: Call the method under test
        boolean result = applicationService.deleteCandidateFromApplication(applicationId, candidateId);

        // Assert: Verify the results
        assertThat(result).isTrue();
        assertThat(application.getCandidates()).isNotNull();
        assertThat(application.getCandidates()).isNotIn(candidateId);
        assertEquals(2, application.getCandidates().size());

        // Verify: Check method interactions
        verify(applicationRepository).findById(applicationId);
        verify(applicationRepository).save(application);


    }

    @Test
    @DisplayName("Sets the application status successfully ")
    void testSetApplicationStatusSuccessfully() {

        String status="KAPATILDI";

        when(applicationRepository.findById(testApplication.getId())).thenReturn(Optional.of(testApplication));
        when(applicationRepository.save(any(Application.class))).thenReturn(testApplication);

        applicationService.setApplicationStatus(status, testApplication.getId());

        verify(applicationRepository).findById(testApplication.getId());
        verify(applicationRepository).save(any(Application.class));

        assertEquals(ApplicationStatusEnum.KAPATILDI, testApplication.getApplicationStatus());



    }

    @Test
    @DisplayName("Finds the application by id successfully")
    void testFindApplicationByIdSuccessfully() {
        Long applicationId = 1L;
        Application application = new Application();
        application.setId(applicationId);

        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));

        // Act
        Optional<Application> result = applicationService.findById(applicationId);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(applicationId, result.get().getId());
        verify(applicationRepository).findById(applicationId);


    }

    @Test
    @DisplayName("Gets all application IDs and titles successfully")
    void testGetAllApplicationIdAndTitleSuccessfully() {

        //Arrange data
        Application application1 = new Application();
        application1.setId(1L);
        application1.setApplicationTitle("Software Developer");

        Application application2 = new Application();
        application2.setId(2L);
        application2.setApplicationTitle("Frontend Developer");

        List<Application> mockApplications=Arrays.asList(application1, application2);

        //Mock repository
        when(applicationRepository.findAll()).thenReturn(mockApplications);

        //Act
        List<ApplicationTitleAndIdResponseDTO> result=applicationService.getAllApplicationIdAndTitle();

        //Assert
        assertThat(result).isNotNull();
        assertEquals(2, result.size());
        assertThat(result.get(0).getApplicationTitle()).isEqualTo("Software Developer");
        assertThat(result.get(1).getApplicationTitle()).isEqualTo("Frontend Developer");

        // Verify repository interaction
        verify(applicationRepository).findAll();

    }





    @Test
    @DisplayName("Should add a candidate to an application successfully when candidates list is not null")
    void testAddCandidateToApplicationWithExistingCandidates() {
        // Arrange
        Long applicationId = 1L;
        Long candidateId = 3L;

        Application application = new Application();
        application.setId(applicationId);
        application.setCandidates(new ArrayList<>(Arrays.asList(1L, 2L))); // existing candidates
        application.setApplicationTitle("Test Application");
        application.setApplicationDate(new Date());
        application.setApplicationType(1L);
        application.setApplicationStatus(ApplicationStatusEnum.ACIK);

        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
        when(candidateServiceImpl.findById(candidateId)).thenReturn(new Candidate());
        when(applicationRepository.save(any(Application.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(applicationTypeServiceImpl.findById(1L)).thenReturn(new ApplicationType() {{
            setTypeName("Software Developer");
        }});

        ApplicationAddCandidateRequestDTO requestDTO = new ApplicationAddCandidateRequestDTO();
        requestDTO.setApplicationId(applicationId);
        requestDTO.setCandidateId(candidateId);

        // Act
        ApplicationAddCandidateResponseDTO response = applicationService.addCandidateToApplication(requestDTO);

        // Assert
        assertNotNull(response);
        assertEquals(candidateId, response.getCandidateId());
        assertEquals("Software Developer", response.getApplicationType());
        assertNotNull(application.getCandidates());
        assertEquals(3, application.getCandidates().size());
        assertTrue(application.getCandidates().containsAll(Arrays.asList(1L, 2L, 3L)));

        verify(applicationRepository, atLeastOnce()).findById(applicationId);
        verify(candidateServiceImpl).findById(candidateId);
        verify(applicationRepository).save(application);
        verify(applicationTypeServiceImpl).findById(1L);
    }

    @Test
    @DisplayName("Should add a candidate to an application successfully when candidates list is null")
    void testAddCandidateToApplicationWithNullCandidates() {
        // Arrange
        Long applicationId = 1L;
        Long candidateId = 3L;

        Application application = new Application();
        application.setId(applicationId);
        application.setCandidates(null); // null list
        application.setApplicationTitle("Test Application");
        application.setApplicationDate(new Date());
        application.setApplicationType(1L);
        application.setApplicationStatus(ApplicationStatusEnum.ACIK);

        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
        when(candidateServiceImpl.findById(candidateId)).thenReturn(new Candidate());
        when(applicationRepository.save(any(Application.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(applicationTypeServiceImpl.findById(1L)).thenReturn(new ApplicationType() {{
            setTypeName("Software Developer");
        }});

        ApplicationAddCandidateRequestDTO requestDTO = new ApplicationAddCandidateRequestDTO();
        requestDTO.setApplicationId(applicationId);
        requestDTO.setCandidateId(candidateId);

        // Act
        ApplicationAddCandidateResponseDTO response = applicationService.addCandidateToApplication(requestDTO);

        // Assert
        assertNotNull(response);
        assertEquals(candidateId, response.getCandidateId());
        assertEquals("Software Developer", response.getApplicationType());
        assertNotNull(application.getCandidates());
        assertEquals(1, application.getCandidates().size());
        assertEquals(candidateId, application.getCandidates().get(0));

        verify(applicationRepository, atLeastOnce()).findById(applicationId);
        verify(candidateServiceImpl).findById(candidateId);
        verify(applicationRepository).save(application);
        verify(applicationTypeServiceImpl).findById(1L);
    }


    @Test
    @DisplayName("Should read application with candidates successfully")
    void testReadWithCandidatesSuccessfully() {
        // Arrange
        Long applicationId = 1L;

        Application application = new Application();
        application.setId(applicationId);
        application.setApplicationTitle("Test Application");
        application.setApplicationDate(new Date());
        application.setApplicationType(1L);
        application.setApplicationStatus(ApplicationStatusEnum.ACIK);
        application.setCandidates(Arrays.asList(1L, 2L));

        when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));

        Candidate candidate1 = new Candidate();
        candidate1.setId(1L);
        Candidate candidate2 = new Candidate();
        candidate2.setId(2L);

        when(candidateServiceImpl.findById(1L)).thenReturn(candidate1);
        when(candidateServiceImpl.findById(2L)).thenReturn(candidate2);

        when(candidateServiceImpl.toDTO(candidate1)).thenReturn(new CandidateResponseDTO() {{ setId(1L); }});
        when(candidateServiceImpl.toDTO(candidate2)).thenReturn(new CandidateResponseDTO() {{ setId(2L); }});

        when(applicationTypeServiceImpl.findById(1L)).thenReturn(new ApplicationType() {{
            setTypeName("Software Developer");
        }});

        // Act
        ApplicationReadByIdResponseDTO response = applicationService.readWithCandidates(applicationId);

        // Assert
        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(applicationId);
        assertThat(response.getApplicationType()).isEqualTo("Software Developer");

        verify(applicationRepository).findById(applicationId);
        verify(candidateServiceImpl).findById(1L);
        verify(candidateServiceImpl).findById(2L);
        verify(candidateServiceImpl, times(2)).toDTO(any(Candidate.class));
        verify(applicationTypeServiceImpl).findById(1L);
    }






}