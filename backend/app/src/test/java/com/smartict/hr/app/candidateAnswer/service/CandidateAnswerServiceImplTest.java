package com.smartict.hr.app.candidateAnswer.service;

import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.service.AnswerServiceImpl;
import com.smartict.hr.app.candidate.entity.Candidate;
import com.smartict.hr.app.candidate.service.CandidateServiceImpl;
import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerRequest;
import com.smartict.hr.app.candidateAnswer.dto.CandidateAnswerResponse;
import com.smartict.hr.app.candidateAnswer.entity.CandidateAnswer;
import com.smartict.hr.app.candidateAnswer.mapper.CandidateAnswerMapper;
import com.smartict.hr.app.candidateAnswer.repository.CandidateAnswerRepository;
import com.smartict.hr.app.exam.entity.Exam;
import com.smartict.hr.app.exam.service.ExamServiceImpl;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.service.QuestionServiceImpl;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CandidateAnswerServiceImplTest {

    @Mock
    private CandidateAnswerRepository repository;

    @Mock
    private CandidateAnswerMapper mapper;

    @Mock
    private CandidateServiceImpl candidateService;

    @Mock
    private ExamServiceImpl examService;

    @Mock
    private QuestionServiceImpl questionService;

    @Mock
    private AnswerServiceImpl answerService;

    @InjectMocks
    private CandidateAnswerServiceImpl service;

    @Test
    @DisplayName("Finds answer by id successfully ")
    void testFindById_Success() {
        CandidateAnswer answer = new CandidateAnswer();
        answer.setId(1L);

        when(repository.findById(1L)).thenReturn(Optional.of(answer));

        CandidateAnswer result = service.findById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(repository).findById(1L);
    }

    @Test
    @DisplayName("Find by id test if id is not found")
    void testFindById_NotFound() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(EntityNotFoundException.class, () -> service.findById(99L));
        verify(repository).findById(99L);
    }

    @Test
    @DisplayName("Creates answer successfully")
    void testCreate_Success() {
        CandidateAnswerRequest req = new CandidateAnswerRequest();
        req.setCandidateId(1L);
        req.setExamId(2L);
        req.setQuestionId(3L);
        req.setAnswerId(4L);

        Candidate candidate = new Candidate();
        candidate.setId(1L);
        Exam exam = new Exam();
        exam.setId(2L);
        Question question = new Question();
        question.setId(3L);
        Answer answer = new Answer();
        answer.setId(4L);

        CandidateAnswer entity = new CandidateAnswer();
        CandidateAnswerResponse dto = new CandidateAnswerResponse();

        when(candidateService.findById(1L)).thenReturn(candidate);
        when(examService.findExamById(2L)).thenReturn(exam);
        when(questionService.findById(3L)).thenReturn(question);
        when(answerService.findById(4L)).thenReturn(answer);
        when(mapper.toEntity(req)).thenReturn(entity);
        when(repository.save(entity)).thenReturn(entity);
        when(mapper.toDto(entity)).thenReturn(dto);

        CandidateAnswerResponse result = service.create(req);

        assertNotNull(result);
        verify(candidateService).findById(1L);
        verify(examService).findExamById(2L);
        verify(questionService).findById(3L);
        verify(answerService).findById(4L);
        verify(repository).save(entity);
        verify(mapper).toDto(entity);
        assertEquals(candidate, entity.getCandidate());
        assertEquals(exam, entity.getExam());
        assertEquals(question, entity.getQuestion());
        assertEquals(answer, entity.getAnswer());
    }

    @Test
    @DisplayName("Creates candidate answer successfully with null answer")
    void testCreate_WithNullAnswer() {
        CandidateAnswerRequest req = new CandidateAnswerRequest();
        req.setCandidateId(1L);
        req.setExamId(2L);
        req.setQuestionId(3L);
        req.setAnswerId(null); // no answer selected

        Candidate candidate = new Candidate();
        Exam exam = new Exam();
        Question question = new Question();
        CandidateAnswer entity = new CandidateAnswer();
        CandidateAnswerResponse dto = new CandidateAnswerResponse();

        when(candidateService.findById(1L)).thenReturn(candidate);
        when(examService.findExamById(2L)).thenReturn(exam);
        when(questionService.findById(3L)).thenReturn(question);
        when(mapper.toEntity(req)).thenReturn(entity);
        when(repository.save(entity)).thenReturn(entity);
        when(mapper.toDto(entity)).thenReturn(dto);

        CandidateAnswerResponse result = service.create(req);

        assertNotNull(result);
        assertNull(entity.getAnswer());
    }

    @Test
    @DisplayName("Returns all candidate answers for given candidate ID and exam ID")
    void testFindAllByCandidateIdAndExamId() {
        CandidateAnswer a1 = new CandidateAnswer();
        CandidateAnswer a2 = new CandidateAnswer();

        when(repository.findAllByCandidateIdAndExamId(1L, 2L)).thenReturn(List.of(a1, a2));

        List<CandidateAnswer> result = service.findAllByCandidateIdAndExamId(1L, 2L);

        assertEquals(2, result.size());
        verify(repository).findAllByCandidateIdAndExamId(1L, 2L);
    }
}