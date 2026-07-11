package com.smartict.hr.app.exam.service;

import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.service.AnswerService;
import com.smartict.hr.app.candidate.dto.CandidateResponseDTO;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.mapper.CandidateMapper;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.candidateAnswer.entity.CandidateAnswer;
import com.smartict.hr.app.candidateAnswer.service.CandidateAnswerServiceImpl;
import com.smartict.hr.app.exam.dto.ExamAddQuestionRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateRequestDTO;
import com.smartict.hr.app.exam.dto.ExamCreateResponseDTO;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.exam.mapper.ExamMapper;
import com.smartict.hr.app.exam.repository.ExamRepository;
import com.smartict.hr.app.examAssign.dto.ExamAssignResponseDTO;
import com.smartict.hr.app.examAssign.entity.ExamAssign;
import com.smartict.hr.app.examAssign.repository.ExamAssignRepository;
import com.smartict.hr.app.examAssign.service.ExamAssignServiceImpl;
import com.smartict.hr.app.question.Difficulty;
import com.smartict.hr.app.question.dto.QuestionExamRequestDTO;
import com.smartict.hr.app.question.dto.QuestionExamResponseDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.app.question.entity.QuestionGroup;
import com.smartict.hr.app.question.service.QuestionExamListServiceImpl;
import com.smartict.hr.app.question.service.QuestionService;
import com.smartict.hr.base.repository.BaseRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import com.smartict.hr.common.constant.enums.EnumExam;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExamServiceImplTest {
    @Mock
    private ExamRepository examRepository;
    @Mock
    private ExamMapper examMapper;
    @Mock
    private QuestionExamListServiceImpl questionExamListServiceImpl;
    @Mock
    private AnswerService answerService;
    @Mock
    private QuestionService questionService;
    @Mock
    private ExamAssignServiceImpl  examAssignService;
    @Mock
    private CandidateAnswerServiceImpl candidateAnswerService;
    @Mock
    private CandidateMapper candidateMapper;
    @Mock
    private ExamAssignRepository examAssignRepository;
    @Mock
    private CandidateServiceImpl candidateServiceImpl;
    @Mock
    private BaseRepository baseRepository;
    @Mock
    private BaseServiceImpl baseServiceImpl;




    @InjectMocks
    ExamServiceImpl examService;

    @BeforeEach
    void setUp() {

    }

    @Test
    void testCreateExam() {
        // Arrange
        ExamCreateRequestDTO dto = new ExamCreateRequestDTO();
        dto.setName("Test");
        dto.setExamDescription("Hard test to evaluate");
        dto.setType("Leetcode");
        dto.setTotalScore(100);
        dto.setDuration(60);
        dto.setQuestions(Arrays.asList(100L, 200L));

        Exam examEntity = new Exam(); // Entity that mapper returns
        examEntity.setId(1L);
        Exam savedExam = new Exam();  // Entity returned from repository
        savedExam.setId(1L);

        // Mock the mapper and repository
        when(examMapper.toEntity(dto)).thenReturn(examEntity);
        when(examRepository.save(examEntity)).thenReturn(savedExam);
        when(examMapper.toDto(savedExam)).thenReturn(new ExamCreateResponseDTO() {{
            setId(1L);
        }});

        // Act
        ExamCreateResponseDTO result = examService.create(dto);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());

        // Verify
        verify(questionExamListServiceImpl, times(2)).create(argThat(argument ->
                argument.getExamId() == 1L &&
                        (argument.getQuestionId() == 100L || argument.getQuestionId() == 200L)
        ));
        verify(questionExamListServiceImpl, times(2)).create(any());
    }

    @Test
    void testReadExam() {
        // Arrange
        Exam exam1 = new Exam(); exam1.setId(1L);
        Exam exam2 = new Exam(); exam2.setId(2L);
        when(examRepository.findAllByIsDeletedFalse()).thenReturn(Arrays.asList(exam1, exam2));

        ExamCreateResponseDTO dto1 = new ExamCreateResponseDTO(); dto1.setId(1L);
        ExamCreateResponseDTO dto2 = new ExamCreateResponseDTO(); dto2.setId(2L);
        when(examMapper.toDto(Arrays.asList(exam1, exam2))).thenReturn(Arrays.asList(dto1, dto2));

        when(questionExamListServiceImpl.getNumberOfQuestions(1L)).thenReturn(5);
        when(questionExamListServiceImpl.getNumberOfQuestions(2L)).thenReturn(10);

        // Act
        List<ExamCreateResponseDTO> result = examService.read();

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());

        assertEquals(5, result.get(0).getTotalQuestions());
        assertEquals(10, result.get(1).getTotalQuestions());

        verify(examRepository).findAllByIsDeletedFalse();
        verify(examMapper).toDto(Arrays.asList(exam1, exam2));
        verify(questionExamListServiceImpl).getNumberOfQuestions(1L);
        verify(questionExamListServiceImpl).getNumberOfQuestions(2L);

    }

    @Test
    void testFindExamById() {
        //Arrange
        Exam exam = new Exam();
        exam.setId(1L);
        when(examRepository.findById(1L)).thenReturn(Optional.of(exam));

        //Act
        Exam result = examService.findExamById(1L);

        //Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());

        //Verify
        verify(examRepository).findById(1L);

    }

    @Test
    void testQuestionExamDeleteByExamId() {
       // Arrange
        long examId = 1L;
        Exam exam = new Exam();
        exam.setId(examId);

        when(examRepository.findById(examId)).thenReturn(Optional.of(exam));

        // Act
        QuestionExamResponseDTO result = examService.questionExamDeleteByExamId(examId);

        // Assert
        assertNotNull(result);

        // Verify
        verify(examRepository).findById(examId);
        verify(questionExamListServiceImpl).deleteQuestionExamListByExamId(examId);


    }
    @Test
    void testAddQuestions() {
        // Arrange
        long examId = 1L;
        Exam exam = new Exam();
        exam.setId(examId);

        ExamAddQuestionRequestDTO request = new ExamAddQuestionRequestDTO();
        request.setQuestionIds(Arrays.asList(101L, 102L, 103L));

        when(examRepository.findById(examId)).thenReturn(Optional.of(exam));

        // Act
        List<Long> result = examService.addQuestions(examId, request);

        // Assert
        assertNotNull(result);
        assertEquals(3, result.size());
        assertEquals(Arrays.asList(101L, 102L, 103L), result);

        // Verify that create is called for each question
        verify(questionExamListServiceImpl, times(3)).create(argThat(argument ->
                argument.getExamId() == examId &&
                        (argument.getQuestionId() == 101L ||
                                argument.getQuestionId() == 102L ||
                                argument.getQuestionId() == 103L)
        ));
    }
    @Test
    void testCandidateExam_NoAnswers_ThrowsException() {
        long candidateId = 1L;
        long examId = 1L;

        when(candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId))
                .thenReturn(Collections.emptyList());

        RuntimeException exception = assertThrows(RuntimeException.class,
                () -> examService.CandidateExam(candidateId, examId));

        assertEquals("No answers found for candidate 1 in exam 1", exception.getMessage());
    }

    @Test
    void testCandidateExam_AllCorrectAnswers() {
        long candidateId = 1L;
        long examId = 1L;

        // Mock questions
        Question question1 = new Question(); question1.setId(101L); question1.setQuestionPoint(5);
        Question question2 = new Question(); question2.setId(102L); question2.setQuestionPoint(10);
        when(questionService.findQuestionsByExamId(examId))
                .thenReturn(Arrays.asList(question1, question2));

        // Mock candidate answers
        Answer answer1 = new Answer(); answer1.setId(201L); answer1.setIsCorrect(true);
        Answer answer2 = new Answer(); answer2.setId(202L); answer2.setIsCorrect(true);

        CandidateAnswer ca1 = new CandidateAnswer(); ca1.setAnswer(answer1); ca1.setIsSelected(true);
        CandidateAnswer ca2 = new CandidateAnswer(); ca2.setAnswer(answer2); ca2.setIsSelected(true);

        when(candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId))
                .thenReturn(Arrays.asList(ca1, ca2));

        // Mock correct answers from answerService
        when(answerService.findAllByQuestionId(101L)).thenReturn(List.of(answer1));
        when(answerService.findAllByQuestionId(102L)).thenReturn(List.of(answer2));

        // Act
        int score = examService.CandidateExam(candidateId, examId);

        // Assert
        assertEquals(15, score); // 5 + 10
    }

    @Test
    void testCandidateExam_NoCorrectAnswers() {
        long candidateId = 1L;
        long examId = 1L;

        Question question1 = new Question(); question1.setId(101L); question1.setQuestionPoint(5);
        when(questionService.findQuestionsByExamId(examId))
                .thenReturn(List.of(question1));

        Answer correctAnswer = new Answer(); correctAnswer.setId(201L); correctAnswer.setIsCorrect(true);
        when(answerService.findAllByQuestionId(101L)).thenReturn(List.of(correctAnswer));

        Answer selectedAnswer = new Answer(); selectedAnswer.setId(202L); selectedAnswer.setIsCorrect(false);
        CandidateAnswer ca = new CandidateAnswer(); ca.setAnswer(selectedAnswer); ca.setIsSelected(true);

        when(candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId))
                .thenReturn(List.of(ca));

        int score = examService.CandidateExam(candidateId, examId);

        assertEquals(0, score); // candidate selected wrong answer
    }

    /*@Test
    void testFindCandidatesAssignedToExam() {
        // Arrange: create real ExamAssign and Candidate objects
        Candidate candidate1 = new Candidate();
        candidate1.setId(101L);

        Candidate candidate2 = new Candidate();
        candidate2.setId(102L);

        ExamAssign examAssign1 = new ExamAssign();
        examAssign1.setId(101L);
        examAssign1.setCandidate(candidate1);

        ExamAssign examAssign2 = new ExamAssign();
        examAssign2.setId(101L);
        examAssign2.setCandidate(candidate2);

        // Mock repository to return the ExamAssign list
        when(examAssignRepository.findByExamId(101L))
                .thenReturn(Arrays.asList(examAssign1, examAssign2));

        // Mock candidateServiceImpl to return candidates by ID
        when(candidateServiceImpl.findById(101L)).thenReturn(candidate1);
        when(candidateServiceImpl.findById(102L)).thenReturn(candidate2);

        // Act: call the actual method logic
        List<Candidate> result = examAssignService.candidatesByExamId(101L);

        // Assert: verify that the logic ran and returned expected candidates
        assertNotNull(result, "The result list should not be null");
        assertEquals(2, result.size(), "There should be 2 candidates in the result");

        // Check the actual candidates returned
        assertEquals(101L, result.get(0).getId(), "First candidate ID should match");
        assertEquals(102L, result.get(1).getId(), "Second candidate ID should match");

        // Verify interactions with mocks (optional but good practice)
        verify(examAssignRepository, times(1)).findByExamId(101L);
        verify(candidateServiceImpl, times(1)).findById(101L);
        verify(candidateServiceImpl, times(1)).findById(102L);


    }*/ // Bu testin mantiginin dogru oldugunu dusunuyorum

    @Test
    void testSubmitSuccess() {
        long candidateId = 101L;
        long examId = 202L;


        ExamAssignResponseDTO assignDto = new ExamAssignResponseDTO();
        assignDto.setId(1L);
        assignDto.setExamId(examId);
        when(examAssignService.getAssignmentsByCandidateId(candidateId))
                .thenReturn(List.of(assignDto));


        ExamAssign ea = new ExamAssign();
        when(examAssignService.findById(1L)).thenReturn(ea);


        Question q1 = new Question(); q1.setId(301L); q1.setQuestionPoint(5);
        Question q2 = new Question(); q2.setId(302L); q2.setQuestionPoint(10);

        when(questionService.findQuestionsByExamId(examId)).thenReturn(List.of(q1, q2));

        Answer correct1 = new Answer(); correct1.setId(401L); correct1.setIsCorrect(true);
        Answer correct2 = new Answer(); correct2.setId(402L); correct2.setIsCorrect(true);
        when(answerService.findAllByQuestionId(301L)).thenReturn(List.of(correct1));
        when(answerService.findAllByQuestionId(302L)).thenReturn(List.of(correct2));

        CandidateAnswer ca1 = new CandidateAnswer(); ca1.setAnswer(correct1); ca1.setIsSelected(true);
        CandidateAnswer ca2 = new CandidateAnswer(); ca2.setAnswer(correct2); ca2.setIsSelected(true);
        when(candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId))
                .thenReturn(List.of(ca1, ca2));


        doNothing().when(examAssignService).save(any());


        boolean result = examService.submit(candidateId, examId);


        assertTrue(result);
        assertEquals(15, ea.getScore());
        assertTrue(ea.getIsCompleted());


        verify(examAssignService).getAssignmentsByCandidateId(candidateId);
        verify(examAssignService).findById(1L);
        verify(examAssignService).save(ea);
    }

    @Test
    void testReadQuestionWithRealAndSelectedAnswers() {
        long examId = 1L;
        long candidateId = 1L;

        // Mock ExamCreateResponseDTO and exam
        Exam examEntity = new Exam();
        examEntity.setId(examId);

        ExamCreateResponseDTO examDto = new ExamCreateResponseDTO();
        examDto.setId(examId);

        // Mock question IDs returned by readAllQue
        List<Long> questionIds = Arrays.asList(101L, 102L);
        when(questionExamListServiceImpl.readAllQue(examId)).thenReturn(questionIds);

        // Mock Questions
        Question q1 = new Question(); q1.setId(101L);
        Question q2 = new Question(); q2.setId(102L);
        when(questionService.findById(101L)).thenReturn(q1);
        when(questionService.findById(102L)).thenReturn(q2);

        // Mock ExamMapper toDto
        when(examMapper.toDto(examEntity)).thenReturn(examDto);

        // Mock examRepository to find exam
        when(examRepository.findById(examId)).thenReturn(Optional.of(examEntity));

        // Prepare CandidateAnswers
        Answer answer1 = new Answer(); answer1.setId(201L);
        Answer answer2 = new Answer(); answer2.setId(202L);

        CandidateAnswer ca1 = new CandidateAnswer(); ca1.setAnswer(answer1); ca1.setIsSelected(true);
        CandidateAnswer ca2 = new CandidateAnswer(); ca2.setAnswer(answer2); ca2.setIsSelected(false);

        when(candidateAnswerService.findAllByCandidateIdAndExamId(candidateId, examId))
                .thenReturn(Arrays.asList(ca1, ca2));

        // Mock correct answers for each question
        AnswerResponseDTO ar1 = new AnswerResponseDTO(); ar1.setId(201L);
        AnswerResponseDTO ar2 = new AnswerResponseDTO(); ar2.setId(202L);

        when(answerService.getAnswersOfQuestion(101L)).thenReturn(List.of(ar1));
        when(answerService.getAnswersOfQuestion(102L)).thenReturn(List.of(ar2));

        // Act
        Map<String, Object> result = examService.readQuestionWithRealAndSelectedAnswers(examId, candidateId);

        // Assert
        assertNotNull(result);
        assertEquals(examId, result.get("examId"));
        assertEquals(candidateId, result.get("candidateId"));

        // Verify questions
        List<?> questions = (List<?>) result.get("questions");
        assertEquals(2, questions.size(), "There should be 2 questions returned");

        // Verify selectedAnswers contains only the selected answer
        Set<?> selectedAnswers = (Set<?>) result.get("selectedAnswers");
        assertEquals(1, selectedAnswers.size());
        assertTrue(selectedAnswers.contains(201L));
        assertFalse(selectedAnswers.contains(202L));

        // Verify interactions
        verify(examRepository).findById(examId);
        verify(questionExamListServiceImpl).readAllQue(examId);
        verify(questionService).findById(101L);
        verify(questionService).findById(102L);
        verify(answerService).getAnswersOfQuestion(101L);
        verify(answerService).getAnswersOfQuestion(102L);
        verify(candidateAnswerService).findAllByCandidateIdAndExamId(candidateId, examId);
    }
    @Test
    void testDeleteQuestionLink() {
        // Arrange
        QuestionExamRequestDTO dto = new QuestionExamRequestDTO();
        dto.setExamId(1L);
        dto.setQuestionId(101L);

        // Mock the returned QuestionExamList (the entity type)
        QuestionExamList foundLink = new QuestionExamList();
        foundLink.setId(555L);

        when(questionExamListServiceImpl.findByExamIdAndQuestionId(1L, 101L)).thenReturn(foundLink);

        // Act
        ResponseEntity<String> response = examService.deleteQuestionLink(dto);

        // Assert
        assertNotNull(response);
        assertEquals(200, response.getStatusCodeValue());
        assertEquals("Soru-Sınav bağlantısı silindi", response.getBody());

        // Verify that delete was called with the correct ID
        verify(questionExamListServiceImpl).findByExamIdAndQuestionId(1L, 101L);
        verify(questionExamListServiceImpl).delete(555L);
    }
    @Test
    void whenAssignmentsExistAndNoneCompleted_thenExamCanBeDeleted() {
        Long examId = 2L;

        // Mock repository so findExamById(examId) won't throw
        Exam exam = new Exam();
        exam.setId(examId);
        when(examRepository.findById(examId)).thenReturn(Optional.of(exam));

        ExamAssignResponseDTO assignment = new ExamAssignResponseDTO();
        assignment.setIsCompleted(false);

        when(examAssignService.getAssignmentsByExamId(examId))
                .thenReturn(List.of(assignment));

        boolean result = examService.canExamBeDeleted(examId);

        assertTrue(result);

        // Verify calls
        verify(examRepository, times(1)).findById(examId);
        verify(examAssignService, times(1)).getAssignmentsByExamId(examId);
        verifyNoMoreInteractions(examRepository, examAssignService);
    }


    @Test
    void whenAssignmentsExistAndOneCompleted_thenExamCannotBeDeleted() {
        Long examId = 3L;


        Exam exam = new Exam();
        exam.setId(examId);
        when(examRepository.findById(examId)).thenReturn(Optional.of(exam));

        ExamAssignResponseDTO assignment1 = new ExamAssignResponseDTO();
        assignment1.setIsCompleted(false);

        ExamAssignResponseDTO assignment2 = new ExamAssignResponseDTO();
        assignment2.setIsCompleted(true);

        when(examAssignService.getAssignmentsByExamId(examId))
                .thenReturn(List.of(assignment1, assignment2));

        boolean result = examService.canExamBeDeleted(examId);

        assertFalse(result);

        verify(examRepository).findById(examId);
        verify(examAssignService).getAssignmentsByExamId(examId);
    }
    @Test
    void whenNoAssignments_thenExamIsDeleted() {
        Long examId = 1L;
        Exam exam = new Exam();
        exam.setId(examId);

        // No assignments exist
        when(examAssignService.getAssignmentsByExamId(examId)).thenReturn(Collections.emptyList());

        // Stub repository for delete
        when(examRepository.findById(examId)).thenReturn(Optional.of(exam)); // fix here
        when(examRepository.findByIdAndIsDeletedFalse(examId)).thenReturn(Optional.of(exam));
        doNothing().when(examRepository).delete(exam);

        // Act
        boolean result = examService.delete(examId);

        // Assert
        assertTrue(result);
        verify(examAssignService).getAssignmentsByExamId(examId);
        verify(examRepository).findById(examId);
        verify(examRepository).findByIdAndIsDeletedFalse(examId);
        verify(examRepository).delete(exam);
    }


    @Test
    void whenAssignmentsExistAndOneCompleted_thenThrowException() {
        Long examId = 3L;

        ExamAssignResponseDTO assignment = new ExamAssignResponseDTO();
        assignment.setId(200L);
        assignment.setIsCompleted(true);

        when(examAssignService.getAssignmentsByExamId(examId))
                .thenReturn(List.of(assignment));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> examService.delete(examId));

        assertEquals("This exam has been completed by a candidate and cannot be deleted!", ex.getMessage());
        verify(examAssignService).getAssignmentsByExamId(examId);
        verify(examAssignService, never()).delete(anyLong());
    }


    @Test
    void testUpdateMethod() {
        // Arrange
        ExamCreateRequestDTO requestDto = new ExamCreateRequestDTO();
        requestDto.setId(1L);
        requestDto.setName("Updated Exam");
        requestDto.setExamDescription("Updated description");
        requestDto.setType("Updated Type");
        requestDto.setTotalScore(150);
        requestDto.setDuration(90);

        // Mock the base update functionality
        Exam examEntity = new Exam();
        examEntity.setId(1L);
        examEntity.setName("Updated Exam");
        examEntity.setExamDescription("Updated description");
        examEntity.setType(EnumExam.TECHNICAL);
        examEntity.setTotalScore(150);
        examEntity.setDuration(90);

        ExamCreateResponseDTO baseResponse = new ExamCreateResponseDTO();
        baseResponse.setId(1L);
        baseResponse.setName("Updated Exam");
        baseResponse.setExamDescription("Updated description");
        baseResponse.setType("Updated Type");
        baseResponse.setTotalScore(150);
        baseResponse.setDuration(90);

        when(examRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(examEntity));
        //when(examMapper.toEntity(requestDto)).thenReturn(examEntity);
        when(examMapper.toDto(examEntity)).thenReturn(baseResponse);

        // Mock question IDs associated with the exam
        List<Long> examQuestionIds = Arrays.asList(101L, 102L);
        when(questionExamListServiceImpl.readAllQue(1L)).thenReturn(examQuestionIds);

        // Mock Question entities
        Question question1 = createMockQuestion(101L, "Question 1", 10, "MULTIPLE_CHOICE", Difficulty.Kolay);
        Question question2 = createMockQuestion(102L, "Question 2", 15, "TRUE_FALSE", Difficulty.Orta);

        when(questionService.findById(101L)).thenReturn(question1);
        when(questionService.findById(102L)).thenReturn(question2);

        // Mock answers for questions
        AnswerResponseDTO answer1 = createMockAnswerResponseDTO(201L, "Answer 1");
        AnswerResponseDTO answer2 = createMockAnswerResponseDTO(202L, "Answer 2");
        AnswerResponseDTO answer3 = createMockAnswerResponseDTO(203L, "Answer 3");

        when(answerService.getAnswersOfQuestion(101L)).thenReturn(Arrays.asList(answer1, answer2));
        when(answerService.getAnswersOfQuestion(102L)).thenReturn(Arrays.asList(answer3));

        // Act
        when(examRepository.save(examEntity)).thenReturn(examEntity);
        ExamCreateResponseDTO result = examService.update(requestDto);

        // Assert
        assertNotNull(result, "Result should not be null");
        assertEquals(1L, result.getId(), "Exam ID should match");
        assertEquals("Updated Exam", result.getName(), "Exam name should be updated");

        // Assert questions are properly set
        assertNotNull(result.getQuestions(), "Questions list should not be null");
        assertEquals(2, result.getQuestions().size(), "Should have 2 questions");
        assertEquals(2, result.getTotalQuestions(), "Total questions count should be 2");

        // Assert first question details
        QuestionResponseDTO firstQuestion = result.getQuestions().get(0);
        assertEquals(101L, firstQuestion.getId(), "First question ID should match");
        assertEquals("Question 1", firstQuestion.getQuestionText(), "First question text should match");
        assertEquals(10, firstQuestion.getQuestionPoint(), "First question points should match");
        assertEquals("MULTIPLE_CHOICE", firstQuestion.getQuestionType(), "First question type should match");
        assertEquals(Difficulty.Kolay, firstQuestion.getDifficulty(), "First question difficulty should match");
        assertEquals(1L, firstQuestion.getExamId(), "First question exam ID should match");
        assertEquals(2, firstQuestion.getAnswers().size(), "First question should have 2 answers");

        // Assert second question details
        QuestionResponseDTO secondQuestion = result.getQuestions().get(1);
        assertEquals(102L, secondQuestion.getId(), "Second question ID should match");
        assertEquals("Question 2", secondQuestion.getQuestionText(), "Second question text should match");
        assertEquals(15, secondQuestion.getQuestionPoint(), "Second question points should match");
        assertEquals("TRUE_FALSE", secondQuestion.getQuestionType(), "Second question type should match");
        assertEquals(Difficulty.Orta, secondQuestion.getDifficulty(), "Second question difficulty should match");
        assertEquals(1L, secondQuestion.getExamId(), "Second question exam ID should match");
        assertEquals(1, secondQuestion.getAnswers().size(), "Second question should have 1 answer");

        // Verify method calls
        verify(questionExamListServiceImpl).readAllQue(1L);
        verify(questionService).findById(101L);
        verify(questionService).findById(102L);
        verify(answerService).getAnswersOfQuestion(101L);
        verify(answerService).getAnswersOfQuestion(102L);
    }

    @Test
    void testUpdateMethodWithQuestionGroupAndLabels() {
        // Arrange
        ExamCreateRequestDTO requestDto = new ExamCreateRequestDTO();
        requestDto.setId(2L);
        requestDto.setName("Exam with Groups and Labels");

        ExamCreateResponseDTO baseResponse = new ExamCreateResponseDTO();
        baseResponse.setId(2L);
        baseResponse.setName("Exam with Groups and Labels");

        // Mock the repository and mapper for base update functionality
        Exam examEntity = new Exam();
        examEntity.setId(2L);
        examEntity.setName("Exam with Groups and Labels");

        when(examRepository.findByIdAndIsDeletedFalse(2L)).thenReturn(Optional.of(examEntity));
        when(examRepository.save(any(Exam.class))).thenReturn(examEntity);
     //   when(examMapper.toEntity(requestDto)).thenReturn(examEntity);
        when(examMapper.toDto(examEntity)).thenReturn(baseResponse);

        // Mock question with group and labels
        List<Long> examQuestionIds = Arrays.asList(201L);
        when(questionExamListServiceImpl.readAllQue(2L)).thenReturn(examQuestionIds);

        Question questionWithGroupAndLabels = createMockQuestion(201L, "Question with Group", 20, "ESSAY", Difficulty.Zor);

        // Add question group
        QuestionGroup questionGroup = new QuestionGroup();
        questionGroup.setName("Math Questions");
        questionWithGroupAndLabels.setQuestionGroup(questionGroup);

        // Add labels
        Label label1 = new Label();
        label1.setName("Algebra");
        Label label2 = new Label();
        label2.setName("Advanced");
        questionWithGroupAndLabels.setLabels(Arrays.asList(label1, label2));

        when(questionService.findById(201L)).thenReturn(questionWithGroupAndLabels);

        // Mock answers
        AnswerResponseDTO answer = createMockAnswerResponseDTO(301L, "Sample Answer");
        when(answerService.getAnswersOfQuestion(201L)).thenReturn(Arrays.asList(answer));

        // Act
        ExamCreateResponseDTO result = examService.update(requestDto);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.getQuestions().size());
        assertEquals(1, result.getTotalQuestions());

        QuestionResponseDTO questionDto = result.getQuestions().get(0);
        assertEquals("Math Questions", questionDto.getQuestionGroupName(), "Question group name should be set");

        assertNotNull(questionDto.getLabelNames(), "Label names should not be null");
        assertEquals(2, questionDto.getLabelNames().size(), "Should have 2 labels");
        assertTrue(questionDto.getLabelNames().contains("Algebra"), "Should contain 'Algebra' label");
        assertTrue(questionDto.getLabelNames().contains("Advanced"), "Should contain 'Advanced' label");

        // Verify method calls
        verify(questionExamListServiceImpl).readAllQue(2L);
        verify(questionService).findById(201L);
        verify(answerService).getAnswersOfQuestion(201L);
    }

    @Test
    void testUpdateMethodWithNoQuestions() {
        // Arrange
        ExamCreateRequestDTO requestDto = new ExamCreateRequestDTO();
        requestDto.setId(3L);
        requestDto.setName("Exam with No Questions");

        ExamCreateResponseDTO baseResponse = new ExamCreateResponseDTO();
        baseResponse.setId(3L);
        baseResponse.setName("Exam with No Questions");

        // Mock the repository and mapper for base update functionality
        Exam examEntity = new Exam();
        examEntity.setId(3L);
        examEntity.setName("Exam with No Questions");

        when(examRepository.findByIdAndIsDeletedFalse(3L)).thenReturn(Optional.of(examEntity));
        when(examRepository.save(any(Exam.class))).thenReturn(examEntity);
       // when(examMapper.toEntity(requestDto)).thenReturn(examEntity);
        when(examMapper.toDto(examEntity)).thenReturn(baseResponse);

        // Mock empty question list
        when(questionExamListServiceImpl.readAllQue(3L)).thenReturn(Collections.emptyList());

        // Act
        ExamCreateResponseDTO result = examService.update(requestDto);

        // Assert
        assertNotNull(result);
        assertNotNull(result.getQuestions(), "Questions list should not be null");
        assertEquals(0, result.getQuestions().size(), "Should have no questions");
        assertEquals(0, result.getTotalQuestions(), "Total questions should be 0");

        // Verify method calls
        verify(questionExamListServiceImpl).readAllQue(3L);
        verify(questionService, never()).findById(anyLong());
        verify(answerService, never()).getAnswersOfQuestion(anyLong());
    }

    // Helper methods for creating mock objects
    private Question createMockQuestion(Long id, String text, int points, String type, Difficulty difficulty) {
        Question question = new Question();
        question.setId(id);
        question.setQuestionText(text);
        question.setQuestionPoint(points);
        question.setQuestionType(type);
        question.setDifficulty(difficulty);
        question.setDeleted(false);
        question.setCreated_at(LocalDateTime.now());
        question.setUpdated_at(LocalDateTime.now());
        question.setCreated_by("test_user");
        question.setUpdated_by("test_user");
        question.setVersion(1);
        return question;
    }

    private AnswerResponseDTO createMockAnswerResponseDTO(Long id, String text) {
        AnswerResponseDTO answer = new AnswerResponseDTO();
        answer.setId(id);
        answer.setAnswerText(text);
        answer.setCreated_at(LocalDateTime.now());
        answer.setUpdated_at(LocalDateTime.now());
        answer.setCreated_by("test_user");
        answer.setUpdated_by("test_user");
        answer.setVersion(1);
        answer.setDeleted(false);
        return answer;
    }

}

