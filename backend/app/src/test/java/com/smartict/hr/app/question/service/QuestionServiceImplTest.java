package com.smartict.hr.app.question.service;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.service.AnswerService;
import com.smartict.hr.app.question.dto.QuestionRequestDTO;
import com.smartict.hr.app.question.dto.QuestionResponseDTO;
import com.smartict.hr.app.question.entity.*;
import com.smartict.hr.app.question.mapper.QuestionMapper;
import com.smartict.hr.app.question.repository.LabelRepository;
import com.smartict.hr.app.question.repository.QuestionLabelRepository;
import com.smartict.hr.app.question.repository.QuestionRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;


import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuestionServiceImplTest {
    @Mock
    private QuestionRepository repository;

    @Mock
    private AnswerService answerService;

    @Mock
    private QuestionMapper mapper;

    @Mock
    private LabelRepository labelRepository;

    @Mock
    private QuestionLabelRepository questionLabelRepository;

    @Mock
    private QuestionGroupServiceImpl questionGroupService;

    @Mock
    private LabelServiceImpl labelService;

    @Mock
    private QuestionExamListServiceImpl questionExamListService;

    @InjectMocks
    private QuestionServiceImpl questionService;

    @Test
    void findById_Exists() {
        Question q = new Question();
        q.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(q));

        Question result = questionService.findById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
    }

    @Test
    void findById_NotExists() {
        when(repository.findById(1L)).thenReturn(Optional.empty());

        EntityNotFoundException ex = assertThrows(EntityNotFoundException.class, () -> questionService.findById(1L));
        assertEquals("Question not found", ex.getMessage());
    }

    @Test
    void softDelete() {
        Question q = new Question();
        q.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(q));
        when(repository.save(q)).thenReturn(q);

        boolean result = questionService.softDelete(1L);

        assertTrue(result);
        assertTrue(q.isDeleted());
        verify(repository, times(1)).save(q);
    }

    @Test
    void canQuestionBeDeleted_True() {
        when(repository.findById(1L)).thenReturn(Optional.of(new Question()));
        when(questionExamListService.findByQuestionId(1L)).thenReturn(Collections.emptyList());

        boolean result = questionService.canQuestionBeDeleted(1L);

        assertTrue(result);
    }

    @Test
    void testDelete_WhenCanBeDeleted() {

        QuestionServiceImpl spyService = spy(questionService);


        doReturn(true).when(spyService).canQuestionBeDeleted(1L);


        when(repository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(new Question()));


        boolean result = spyService.delete(1L);


        assertTrue(result);
        verify(spyService, times(1)).canQuestionBeDeleted(1L);
        verify(repository, times(1)).delete(any(Question.class));
    }


    @Test
    void delete_WhenCannotBeDeleted() {
        QuestionServiceImpl spyService = spy(questionService);
        doReturn(false).when(spyService).canQuestionBeDeleted(1L);

        RuntimeException ex = assertThrows(RuntimeException.class, () -> spyService.delete(1L));
        assertEquals("This question cannot be deleted because it is assigned to an exam!", ex.getMessage());
    }

    @Test
    void createQuestion_WithLabelsAndAnswers() {
        QuestionRequestDTO dto = new QuestionRequestDTO();

        AnswerRequestDTO answerDto1 = new AnswerRequestDTO();
        answerDto1.setAnswerText("answer1");
        answerDto1.setQuestionId(1L);
        answerDto1.setIsCorrect(true);

        AnswerRequestDTO answerDto2 = new AnswerRequestDTO();
        answerDto2.setAnswerText("answer2");
        answerDto2.setQuestionId(2L);
        answerDto2.setIsCorrect(true);

        Label label=new Label();
        label.setId(10L);
        label.setName("Label1");

        Label label2 = new Label();
        label2.setId(20L);
        label2.setName("Label2");

        dto.setQuestionGroupId(1L);
        dto.setLabelIds(Arrays.asList(10L,20L));
        dto.setAnswers(Arrays.asList(answerDto1, answerDto2));

        QuestionGroup group = new QuestionGroup();
        group.setId(1L);
        when(questionGroupService.findById(1L)).thenReturn(group);

        Question savedQuestion = new Question();
        savedQuestion.setId(100L);
        when(mapper.toEntity(dto)).thenReturn(new Question());
        when(repository.save(any(Question.class))).thenReturn(savedQuestion);
        when(labelRepository.findById(10L)).thenReturn(Optional.of(label));
        when(labelRepository.findById(20L)).thenReturn(Optional.of(label2));

        QuestionResponseDTO responseDTO = new QuestionResponseDTO();
        when(mapper.toDto(savedQuestion)).thenReturn(responseDTO);

        QuestionResponseDTO result = questionService.createQue(dto);

        assertNotNull(result);
        verify(repository, times(1)).save(any(Question.class));
        verify(questionLabelRepository, times(2)).save(any(QuestionLabel.class));
        verify(answerService, times(2)).saveAnswer(any(Answer.class));
    }
    @Test
    void updateQuestion_WithLabelsAndAnswers() {
        QuestionRequestDTO dto = new QuestionRequestDTO();
        dto.setId(1L);
        dto.setQuestionGroupId(1L);
        dto.setLabelIds(Arrays.asList(10L, 20L));

        AnswerRequestDTO answerDto = new AnswerRequestDTO();
        answerDto.setAnswerText("Answer Updated");
        answerDto.setIsCorrect(true);
        dto.setAnswers(Collections.singletonList(answerDto));

        Label label=new Label();
        label.setId(10L);
        label.setName("Label1");

        Label label2 = new Label();
        label2.setId(20L);
        label2.setName("Label2");

        Question existing = new Question();
        existing.setId(1L);

        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(questionGroupService.findById(1L)).thenReturn(new QuestionGroup());
        when(labelService.findById(10L)).thenReturn(label);
        when(labelService.findById(20L)).thenReturn(label2);
        when(repository.save(existing)).thenReturn(existing);
        when(mapper.toDto(existing)).thenReturn(new QuestionResponseDTO());

        QuestionResponseDTO result = questionService.update(dto);

        assertNotNull(result);
        verify(repository).save(existing);
        verify(answerService).saveAnswer(any(Answer.class));
    }
    @Test
    void readQuestionById_WithLabelsAndAnswers() {
        Question q = new Question();
        q.setId(1L);
        q.setQuestionText("Q1");

        Label label = new Label();
        label.setName("Label1");
        q.setLabels(Collections.singletonList(label));

        Answer answer = new Answer();
        answer.setAnswerText("Answer1");
        answer.setIsCorrect(true);
        q.setAnswers(Collections.singletonList(answer));

        QuestionGroup group = new QuestionGroup();
        group.setName("Group1");
        q.setQuestionGroup(group);

        when(repository.findById(1L)).thenReturn(Optional.of(q));

        QuestionResponseDTO dto = questionService.readQuestionById(1L);

        assertEquals("Q1", dto.getQuestionText());
        assertEquals("Group1", dto.getQuestionGroupName());
        assertEquals(1, dto.getLabelNames().size());
        assertEquals(1, dto.getAnswers().size());
    }

    @Test
    void findByIdAndIsDeletedFalse_Found() {
        Question q = new Question();
        when(repository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(q));

        Optional<Question> result = questionService.findByIdAndIsDeletedFalse(1L);

        assertTrue(result.isPresent());
    }

    @Test
    void findByIdAndIsDeletedFalse_NotFound() {
        when(repository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.empty());

        Optional<Question> result = questionService.findByIdAndIsDeletedFalse(1L);

        assertFalse(result.isPresent());
    }

    @Test
    void findQuestionsByExamId_ReturnsQuestions() {
        Question q1 = new Question();
        Question q2 = new Question();

        when(repository.findByExamId(1L)).thenReturn(Arrays.asList(q1, q2));

        var result = questionService.findQuestionsByExamId(1L);

        assertEquals(2, result.size());
    }

    @Test
    void readAllQuestions_ReturnsMappedQuestions() {
        Question q = new Question();
        q.setId(1L);
        q.setQuestionText("Q1");

        QuestionLabel ql = new QuestionLabel();
        Label label = new Label();
        label.setName("Label1");
        ql.setLabel(label);
        ql.setQuestion(q);

        Answer answer = new Answer();
        answer.setAnswerText("Answer1");
        q.setAnswers(Collections.singletonList(answer));

        QuestionGroup group = new QuestionGroup();
        group.setName("Group1");
        q.setQuestionGroup(group);

        when(repository.findAllByIsDeletedFalse()).thenReturn(Collections.singletonList(q));
        when(questionLabelRepository.findByQuestionId(1L)).thenReturn(Collections.singletonList(ql));

        var result = questionService.readAllQuestions();

        assertEquals(1, result.size());
        assertEquals("Q1", result.get(0).getQuestionText());
        assertEquals("Group1", result.get(0).getQuestionGroupName());
        assertEquals(1, result.get(0).getLabelNames().size());
        assertEquals(1, result.get(0).getAnswers().size());
    }







}