package com.smartict.hr.app.personnel.service;

import static org.junit.jupiter.api.Assertions.*;

import com.smartict.hr.app.application.dto.ApplicationResponseDTO;
import com.smartict.hr.app.application.service.ApplicationServiceImpl;
import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.evaluation.dto.EvaluationResponse;
import com.smartict.hr.app.evaluation.service.EvaluationServiceImpl;
import com.smartict.hr.app.exam.dto.ExamCreateResponseDTO;
import com.smartict.hr.app.exam.service.ExamService;
import com.smartict.hr.app.meeting.dto.MeetingResponseDTO;
import com.smartict.hr.app.meeting.service.MeetingServiceImpl;
import com.smartict.hr.app.personnel.dto.MenuItemCountResponseDTO;
import com.smartict.hr.app.personnel.dto.PersonnelRequestDTO;
import com.smartict.hr.app.personnel.dto.PersonnelResponseDTO;
import com.smartict.hr.app.personnel.dto.PersonnelUpdateDTO;
import com.smartict.hr.app.personnel.entity.Personnel;
import com.smartict.hr.app.personnel.mapper.PersonnelMapper;
import com.smartict.hr.app.personnel.repository.PersonnelRepository;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.service.QuestionService;
import com.smartict.hr.common.constant.enums.EnumRole;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PersonnelServiceImplTest {

    @Mock
    private PersonnelRepository personnelRepository;

    @Mock
    private PersonnelMapper personnelMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private CandidateServiceImpl candidateService;

    @Mock
    private ExamService examService;

    @Mock
    private QuestionService questionService;

    @Mock
    private EvaluationServiceImpl evaluationService;

    @Mock
    private MeetingServiceImpl meetingService;

    @Mock
    private ApplicationServiceImpl applicationService;

    @InjectMocks
    private PersonnelServiceImpl personnelService;

    private PersonnelRequestDTO personnelRequestDTO;
    private Personnel personnel;
    private PersonnelResponseDTO personnelResponseDTO;
    private PersonnelUpdateDTO personnelUpdateDTO;

    @BeforeEach
    void setUp() {
        // Setup test data
        personnelRequestDTO = new PersonnelRequestDTO();
        personnelRequestDTO.setFirstName("Mehmet");
        personnelRequestDTO.setLastName("Yilmaz");
        personnelRequestDTO.setPhone("05422278459");
        personnelRequestDTO.setEmail("mehmety@gmail.com");
        personnelRequestDTO.setAddress("Ankara");
        personnelRequestDTO.setRole(EnumRole.ROLE_ADMIN);
        personnelRequestDTO.setUsername("mehmetyilmaz");
        personnelRequestDTO.setPassword("password123");

        personnel = new Personnel();
        personnel.setId(1L);
        personnel.setFirstName("Mehmet");
        personnel.setLastName("Yilmaz");
        personnel.setPhone("05422278459");
        personnel.setEmail("mehmety@gmail.com");
        personnel.setAddress("Ankara");
        personnel.setRole(EnumRole.ROLE_ADMIN);
        personnel.setUsername("mehmetyilmaz");
        personnel.setPassword("encodedPassword");

        personnelResponseDTO = new PersonnelResponseDTO();
        personnelResponseDTO.setId(1L);
        personnelResponseDTO.setFirstName("Mehmet");
        personnelResponseDTO.setLastName("Yilmaz");
        personnelResponseDTO.setEmail("mehmety@gmail.com");
        personnelResponseDTO.setRole(EnumRole.ROLE_ADMIN);

        personnelUpdateDTO = new PersonnelUpdateDTO();
        personnelUpdateDTO.setFirstName("Ayse");
        personnelUpdateDTO.setLastName("Demir");
        personnelUpdateDTO.setPhone("05324422264");
        personnelUpdateDTO.setEmail("aysedemir@gmail.com");
        personnelUpdateDTO.setAddress("Bursa");
    }

    @Test
    void create_ShouldCreatePersonnelSuccessfully() {
        // Arrange
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(personnelRepository.save(any(Personnel.class))).thenReturn(personnel);
        when(personnelMapper.toDto(personnel)).thenReturn(personnelResponseDTO);

        // Act
        PersonnelResponseDTO result = personnelService.create(personnelRequestDTO);

        // Assert
        assertNotNull(result);
        assertEquals(personnelResponseDTO.getId(), result.getId());
        assertEquals(personnelResponseDTO.getEmail(), result.getEmail());

        verify(passwordEncoder).encode("password123");
        verify(personnelRepository).save(any(Personnel.class));
        verify(personnelMapper).toDto(personnel);
    }

    @Test
    void create_ShouldEncodePassword() {
        // Arrange
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(personnelRepository.save(any(Personnel.class))).thenReturn(personnel);
        when(personnelMapper.toDto(personnel)).thenReturn(personnelResponseDTO);

        // Act
        personnelService.create(personnelRequestDTO);

        // Assert
        verify(passwordEncoder).encode("password123");
        verify(personnelRepository).save(argThat(savedPersonnel ->
                savedPersonnel.getPassword().equals("encodedPassword")
        ));
    }

    @Test
    void create_ShouldSetAllFieldsCorrectly() {
        // Arrange
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        when(personnelRepository.save(any(Personnel.class))).thenReturn(personnel);
        when(personnelMapper.toDto(personnel)).thenReturn(personnelResponseDTO);

        // Act
        personnelService.create(personnelRequestDTO);

        // Assert
        verify(personnelRepository).save(argThat(savedPersonnel ->
                savedPersonnel.getFirstName().equals("Mehmet") &&
                        savedPersonnel.getLastName().equals("Yilmaz") &&
                        savedPersonnel.getPhone().equals("05422278459") &&
                        savedPersonnel.getEmail().equals("mehmety@gmail.com") &&
                        savedPersonnel.getAddress().equals("Ankara") &&
                        savedPersonnel.getRole() == EnumRole.ROLE_ADMIN &&
                        savedPersonnel.getUsername().equals("mehmetyilmaz") &&
                        savedPersonnel.getPassword().equals("encodedPassword")
        ));
    }

    @Test
    void findById_ShouldReturnPersonnelWhenExists() {
        // Arrange
        Long personnelId = 1L;
        when(personnelRepository.findById(personnelId)).thenReturn(Optional.of(personnel));

        // Act
        Personnel result = personnelService.findById(personnelId);

        // Assert
        assertNotNull(result);
        assertEquals(personnel.getId(), result.getId());
        verify(personnelRepository).findById(personnelId);
    }

    @Test
    void findById_ShouldThrowEntityNotFoundExceptionWhenNotFound() {
        // Arrange
        Long personnelId = 999L;
        when(personnelRepository.findById(personnelId)).thenReturn(Optional.empty());

        // Act & Assert
        EntityNotFoundException exception = assertThrows(EntityNotFoundException.class,
                () -> personnelService.findById(personnelId));

        assertEquals("Personnel with id 999 not found", exception.getMessage());
        verify(personnelRepository).findById(personnelId);
    }

    @Test
    void updateProfile_ShouldUpdatePersonnelSuccessfully() {
        // Arrange
        Long personnelId = 1L;
        when(personnelRepository.findById(personnelId)).thenReturn(Optional.of(personnel));
        when(personnelRepository.save(any(Personnel.class))).thenReturn(personnel);

        // Act
        Personnel result = personnelService.updateProfile(personnelId, personnelUpdateDTO);

        // Assert
        assertNotNull(result);
        assertEquals("Ayse", result.getFirstName());
        assertEquals("Demir", result.getLastName());
        assertEquals("05324422264", result.getPhone());
        assertEquals("aysedemir@gmail.com", result.getEmail());
        assertEquals("Bursa", result.getAddress());

        verify(personnelRepository).findById(personnelId);
        verify(personnelRepository).save(personnel);
    }

    @Test
    void updateProfile_ShouldThrowRuntimeExceptionWhenPersonnelNotFound() {
        // Arrange
        Long personnelId = 999L;
        when(personnelRepository.findById(personnelId)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> personnelService.updateProfile(personnelId, personnelUpdateDTO));

        assertEquals("Personnel not found", exception.getMessage());
        verify(personnelRepository).findById(personnelId);
        verify(personnelRepository, never()).save(any(Personnel.class));
    }

    @Test
    void updateProfile_ShouldNotUpdatePasswordOrUsername() {
        // Arrange
        Long personnelId = 1L;
        String originalUsername = personnel.getUsername();
        String originalPassword = personnel.getPassword();

        when(personnelRepository.findById(personnelId)).thenReturn(Optional.of(personnel));
        when(personnelRepository.save(any(Personnel.class))).thenReturn(personnel);

        // Act
        Personnel result = personnelService.updateProfile(personnelId, personnelUpdateDTO);

        // Assert
        assertEquals(originalUsername, result.getUsername());
        assertEquals(originalPassword, result.getPassword());
    }

    @Test
    void testReturnCountOfMenuItems() {
        // Mock personnel repository
        List<Personnel> personnelList = Arrays.asList(new Personnel(), new Personnel());
        when(personnelRepository.findAllByIsDeletedFalse()).thenReturn(personnelList);


        // Mock other services
        when(personnelMapper.toDto(personnelList)).thenReturn(Arrays.asList(
                new PersonnelResponseDTO(),
                new PersonnelResponseDTO()
        ));

        when(candidateService.read()).thenReturn(Arrays.asList(
                new CandidateResponseDTO(),
                new CandidateResponseDTO(),
                new CandidateResponseDTO()
        ));

        when(examService.read()).thenReturn(Arrays.asList(
                new ExamCreateResponseDTO()
        ));

        when(questionService.read()).thenReturn(Arrays.asList(
                new QuestionResponseDTO(),
                new QuestionResponseDTO()
        ));

        when(evaluationService.read()).thenReturn(Arrays.asList(
                new EvaluationResponse(),
                new EvaluationResponse(),
                new EvaluationResponse(),
                new EvaluationResponse()
        ));

        when(meetingService.read()).thenReturn(Arrays.asList(
                new MeetingResponseDTO()
        ));

        when(applicationService.read()).thenReturn(Arrays.asList(
                new ApplicationResponseDTO(),
                new ApplicationResponseDTO()
        ));

        // Call the method
        MenuItemCountResponseDTO result = personnelService.returnCountOfMenuItems();

        // Assert counts
        assertEquals(2, result.getPersonnelCount());
        assertEquals(3, result.getCandidateCount());
        assertEquals(1, result.getExamCount());
        assertEquals(2, result.getQuestionCount());
        assertEquals(4, result.getEvaluationCount());
        assertEquals(1, result.getMeetingCount());
        assertEquals(2, result.getApplicationCount());

        // Verify repository and service reads
        verify(personnelRepository).findAllByIsDeletedFalse();
        verify(candidateService).read();
        verify(examService).read();
        verify(questionService).read();
        verify(evaluationService).read();
        verify(meetingService).read();
        verify(applicationService).read();
    }

    @Test
    void returnCountOfMenuItems_ShouldHandleEmptyLists() {
        // Arrange
        when(personnelService.read()).thenReturn(Arrays.asList());
        when(candidateService.read()).thenReturn(Arrays.asList());
        when(examService.read()).thenReturn(Arrays.asList());
        when(questionService.read()).thenReturn(Arrays.asList());
        when(evaluationService.read()).thenReturn(Arrays.asList());
        when(meetingService.read()).thenReturn(Arrays.asList());
        when(applicationService.read()).thenReturn(Arrays.asList());

        // Act
        MenuItemCountResponseDTO result = personnelService.returnCountOfMenuItems();

        // Assert
        assertNotNull(result);
        assertEquals(0L, result.getPersonnelCount());
        assertEquals(0L, result.getCandidateCount());
        assertEquals(0L, result.getExamCount());
        assertEquals(0L, result.getQuestionCount());
        assertEquals(0L, result.getEvaluationCount());
        assertEquals(0L, result.getMeetingCount());
        assertEquals(0L, result.getApplicationCount());
    }

    @Test
    void create_ShouldHandleNullFieldsGracefully() {
        // Arrange
        PersonnelRequestDTO requestWithNulls = new PersonnelRequestDTO();
        requestWithNulls.setUsername("testuser");
        requestWithNulls.setPassword("password");
        requestWithNulls.setEmail("test@example.com");
        requestWithNulls.setRole(EnumRole.ROLE_ADMIN);
        // Other fields are null

        Personnel personnelWithNulls = new Personnel();
        personnelWithNulls.setId(1L);
        personnelWithNulls.setUsername("testuser");
        personnelWithNulls.setPassword("encodedPassword");
        personnelWithNulls.setEmail("test@example.com");
        personnelWithNulls.setRole(EnumRole.ROLE_ADMIN);

        PersonnelResponseDTO responseWithNulls = new PersonnelResponseDTO();
        responseWithNulls.setId(1L);
        responseWithNulls.setEmail("test@example.com");
        responseWithNulls.setRole(EnumRole.ROLE_ADMIN);

        when(passwordEncoder.encode("password")).thenReturn("encodedPassword");
        when(personnelRepository.save(any(Personnel.class))).thenReturn(personnelWithNulls);
        when(personnelMapper.toDto(personnelWithNulls)).thenReturn(responseWithNulls);

        // Act
        PersonnelResponseDTO result = personnelService.create(requestWithNulls);

        // Assert
        assertNotNull(result);
        verify(personnelRepository).save(argThat(savedPersonnel ->
                savedPersonnel.getFirstName() == null &&
                        savedPersonnel.getLastName() == null &&
                        savedPersonnel.getPhone() == null &&
                        savedPersonnel.getAddress() == null
        ));
    }


}