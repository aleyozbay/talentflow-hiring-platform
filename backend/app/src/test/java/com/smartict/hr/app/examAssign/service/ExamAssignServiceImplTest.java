package com.smartict.hr.app.examAssign.service;

import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.answer.service.AnswerService;
import com.smartict.hr.app.exam.service.ExamService;
import com.smartict.hr.app.examAssign.dto.ExamAssignRequestDTO;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.app.examAssign.mapper.ExamAssignMapper;
import com.smartict.hr.app.examAssign.repository.ExamAssignRepository;
import com.smartict.hr.app.question.service.QuestionExamListService;
import com.smartict.hr.app.security.entity.User;
import com.smartict.hr.app.security.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExamAssignServiceImplTest {

    @Mock
    private ExamAssignRepository examAssignRepository;

    @Mock
    private ExamService examService;

    @Mock
    private AnswerService answerService;

    @Mock
    private ExamAssignMapper examAssignMapper;

    @Mock
    private CandidateServiceImpl candidateServiceImpl;

    @Mock
    private QuestionExamListService questionExamListService;

    @Mock
    private UserService userService;

    @InjectMocks
    private ExamAssignServiceImpl examAssignService;

    private ExamAssignRequestDTO examAssignRequestDTO;
    private ExamAssign examAssign;
    private ExamAssignResponseDTO examAssignResponseDTO;
    private Exam exam;
    private User user;
    private Candidate candidate;
    private Answer answer;

    @BeforeEach
    void setUp() {
        // Initialize test data
        examAssignRequestDTO = new ExamAssignRequestDTO();
        examAssignRequestDTO.setExamId(1L);
        examAssignRequestDTO.setCandidateId(1L);

        examAssign = new ExamAssign();
        examAssign.setId(1L);

        examAssignResponseDTO = new ExamAssignResponseDTO();
        examAssignResponseDTO.setId(1L);
        examAssignResponseDTO.setExamId(1L);
        examAssignResponseDTO.setCandidateId(1L);

        exam = new Exam();
        exam.setId(1L);
        exam.setDuration(60);

        user = new User();
        user.setId(1L);

        candidate = new Candidate();
        candidate.setId(1L);

        answer = new Answer();
        answer.setId(1L);
    }

    @Test
    void create_ShouldReturnExamAssignResponseDTO_WhenValidRequest() {
        // Arrange
        when(examService.findExamById(1L)).thenReturn(exam);
        when(userService.findById(1L)).thenReturn(Optional.of(user));
        when(examAssignMapper.toEntity(examAssignRequestDTO)).thenReturn(examAssign);
        when(examAssignRepository.save(examAssign)).thenReturn(examAssign);
        when(examAssignMapper.toDto(examAssign)).thenReturn(examAssignResponseDTO);

        // Act
        ExamAssignResponseDTO result = examAssignService.create(examAssignRequestDTO);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(examService).findExamById(1L);
        verify(userService).findById(1L);
        verify(examAssignMapper).toEntity(examAssignRequestDTO);
        verify(examAssignRepository).save(examAssign);
        verify(examAssignMapper).toDto(examAssign);
    }

    @Test
    void create_ShouldThrowException_WhenCandidateNotFound() {
        // Arrange
        when(examService.findExamById(1L)).thenReturn(exam);
        when(userService.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> examAssignService.create(examAssignRequestDTO));
        assertEquals("Candidate not found", exception.getMessage());
        verify(examService).findExamById(1L);
        verify(userService).findById(1L);
        verify(examAssignRepository, never()).save(any(ExamAssign.class));
    }

    @Test
    void getAssignmentsByExamId_ShouldReturnListOfExamAssignResponseDTO() {
        // Arrange
        List<ExamAssign> examAssigns = Arrays.asList(examAssign);
        when(examAssignRepository.findByExamId(1L)).thenReturn(examAssigns);
        when(examAssignMapper.toDto(examAssign)).thenReturn(examAssignResponseDTO);

        // Act
        List<ExamAssignResponseDTO> result = examAssignService.getAssignmentsByExamId(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).getId());
        verify(examAssignRepository).findByExamId(1L);
        verify(examAssignMapper).toDto(examAssign);
    }

    @Test
    void getAssignmentsByCandidateId_ShouldReturnEnhancedExamAssignResponseDTOs() {
        // Arrange
        List<ExamAssign> examAssigns = Arrays.asList(examAssign);
        when(candidateServiceImpl.findById(1L)).thenReturn(candidate);
        when(examAssignRepository.findByCandidateId(1L)).thenReturn(examAssigns);
        when(examAssignMapper.toDto(examAssign)).thenReturn(examAssignResponseDTO);
        when(examService.findExamById(1L)).thenReturn(exam);
        when(questionExamListService.getNumberOfQuestions(1L)).thenReturn(10);

        // Act
        List<ExamAssignResponseDTO> result = examAssignService.getAssignmentsByCandidateId(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).getId());
        assertEquals(60, result.get(0).getDuration());
        assertEquals(10, result.get(0).getNumberOfQuestions());
        verify(candidateServiceImpl).findById(1L);
        verify(examAssignRepository).findByCandidateId(1L);
        verify(examAssignMapper).toDto(examAssign);
        verify(examService).findExamById(1L);
        verify(questionExamListService).getNumberOfQuestions(1L);
    }

    @Test
    void assignAnswersToExam_ShouldReturnUpdatedExamAssignResponseDTO() {
        // Arrange
        List<Long> answerIds = Arrays.asList(1L, 2L);
        List<Answer> answers = Arrays.asList(answer, new Answer());
        when(examAssignRepository.findById(1L)).thenReturn(Optional.of(examAssign));
        when(answerService.findAllById(answerIds)).thenReturn(answers);
        when(examAssignRepository.save(examAssign)).thenReturn(examAssign);
        when(examAssignMapper.toDto(examAssign)).thenReturn(examAssignResponseDTO);

        // Act
        ExamAssignResponseDTO result = examAssignService.assignAnswersToExam(1L, answerIds);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(examAssignRepository).findById(1L);
        verify(answerService).findAllById(answerIds);
        verify(examAssignRepository).save(examAssign);
        verify(examAssignMapper).toDto(examAssign);
    }

    @Test
    void assignAnswersToExam_ShouldThrowException_WhenExamAssignNotFound() {
        // Arrange
        List<Long> answerIds = Arrays.asList(1L, 2L);
        when(examAssignRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> examAssignService.assignAnswersToExam(1L, answerIds));
        assertEquals("ExamAssign not found", exception.getMessage());
        verify(examAssignRepository).findById(1L);
        verify(answerService, never()).findAllById(anyList());
        verify(examAssignRepository, never()).save(any(ExamAssign.class));
    }

    @Test
    void candidatesByExamId_ShouldReturnListOfCandidates() {
        // Arrange
        examAssign.setCandidate(user);
        List<ExamAssign> examAssigns = Arrays.asList(examAssign);
        when(examAssignRepository.findByExamId(1L)).thenReturn(examAssigns);
        when(candidateServiceImpl.findById(1L)).thenReturn(candidate);

        // Act
        List<Candidate> result = examAssignService.candidatesByExamId(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(1L, result.get(0).getId());
        verify(examAssignRepository).findByExamId(1L);
        verify(candidateServiceImpl).findById(1L);
    }

    @Test
    void findById_ShouldReturnExamAssign_WhenExists() {
        // Arrange
        when(examAssignRepository.findById(1L)).thenReturn(Optional.of(examAssign));

        // Act
        ExamAssign result = examAssignService.findById(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(examAssignRepository).findById(1L);
    }

    @Test
    void findById_ShouldThrowException_WhenNotFound() {
        // Arrange
        when(examAssignRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> examAssignService.findById(1L));
        assertEquals("ExamAssign not found", exception.getMessage());
        verify(examAssignRepository).findById(1L);
    }

    @Test
    void save_ShouldCallRepositorySave() {
        // Act
        examAssignService.save(examAssign);

        // Assert
        verify(examAssignRepository).save(examAssign);
    }

    @Test
    void countByCandidateId_ShouldReturnCount() {
        // Arrange
        when(examAssignRepository.countByCandidateId(1L)).thenReturn(5L);

        // Act
        long result = examAssignService.countByCandidateId(1L);

        // Assert
        assertEquals(5L, result);
        verify(examAssignRepository).countByCandidateId(1L);
    }

    @Test
    void getAssignmentsByCandidateId_ShouldHandleEmptyList() {
        // Arrange
        when(candidateServiceImpl.findById(1L)).thenReturn(candidate);
        when(examAssignRepository.findByCandidateId(1L)).thenReturn(Arrays.asList());

        // Act
        List<ExamAssignResponseDTO> result = examAssignService.getAssignmentsByCandidateId(1L);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(candidateServiceImpl).findById(1L);
        verify(examAssignRepository).findByCandidateId(1L);

        // Fix the ambiguous method reference by specifying the exact type
        verify(examAssignMapper, never()).toDto(any(ExamAssign.class));
        verify(examService, never()).findExamById(anyLong());
        verify(questionExamListService, never()).getNumberOfQuestions(anyLong());
    }

    @Test
    void assignAnswersToExam_ShouldHandleEmptyAnswerList() {
        // Arrange
        List<Long> answerIds = Arrays.asList();
        List<Answer> answers = Arrays.asList();
        when(examAssignRepository.findById(1L)).thenReturn(Optional.of(examAssign));
        when(answerService.findAllById(answerIds)).thenReturn(answers);
        when(examAssignRepository.save(examAssign)).thenReturn(examAssign);
        when(examAssignMapper.toDto(examAssign)).thenReturn(examAssignResponseDTO);

        // Act
        ExamAssignResponseDTO result = examAssignService.assignAnswersToExam(1L, answerIds);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(examAssignRepository).findById(1L);
        verify(answerService).findAllById(answerIds);
        verify(examAssignRepository).save(examAssign);
        verify(examAssignMapper).toDto(examAssign);
        assertTrue(examAssign.getAnswers().isEmpty());
    }

    @Test
    void getAssignmentsByExamId_ShouldHandleEmptyList() {
        // Arrange
        when(examAssignRepository.findByExamId(1L)).thenReturn(Arrays.asList());

        // Act
        List<ExamAssignResponseDTO> result = examAssignService.getAssignmentsByExamId(1L);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(examAssignRepository).findByExamId(1L);
        verify(examAssignMapper, never()).toDto(any(ExamAssign.class));
    }
}