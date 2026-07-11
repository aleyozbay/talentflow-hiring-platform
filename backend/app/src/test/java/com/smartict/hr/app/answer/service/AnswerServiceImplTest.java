package com.smartict.hr.app.answer.service;

import com.smartict.hr.app.answer.dto.AnswerRequestDTO;
import com.smartict.hr.app.answer.dto.AnswerResponseDTO;
import com.smartict.hr.app.answer.entity.Answer;
import com.smartict.hr.app.answer.mapper.AnswerMapper;
import com.smartict.hr.app.answer.repository.AnswerRepository;
import com.smartict.hr.app.application.repository.ApplicationRepository;
import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.question.repository.QuestionRepository;
import com.smartict.hr.app.question.service.QuestionService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AnswerServiceImplTest {
    @Mock
    private ApplicationRepository applicationRepository;

    @Mock
    private QuestionRepository questionRepository;

    @Mock
    private AnswerRepository answerRepository;

    @Mock
    private QuestionService questionService;

    @Mock
    private AnswerMapper answerMapper;

    @InjectMocks
    private AnswerServiceImpl answerService;


    @Test
    @DisplayName("Creates answer successfully ")
    void testCreate() {
        //Arrange dto data
        AnswerRequestDTO dto = new AnswerRequestDTO();
        dto.setQuestionId(1L);
        dto.setAnswerText("test");
        dto.setIsCorrect(true);
        Question mockQuestion = new Question();

        mockQuestion.setId(1L);
        Answer answer = new Answer();
        answer.setId(1L);
        answer.setQuestion(mockQuestion);
        answer.setAnswerText("test answer");
        answer.setIsCorrect(true);

        List<Answer> answers = new ArrayList<>();
        answers.add(answer);

        mockQuestion.setAnswers(answers);

        when(questionService.findById(1L)).thenReturn(mockQuestion);
        when(answerMapper.toEntity(dto)).thenReturn(answer);
      
        assertEquals(answerService.create(dto), answerMapper.toDto(answer));

    }

    @Test
    @DisplayName("Deleted answer successfully")
    void testDelete() {
        Answer answer = new Answer();
        answer.setId(1L);
        Answer answer2 = new Answer();
        answer2.setId(2L);

        Question mockQuestion = new Question();
        mockQuestion.setId(1L);

        List<Answer> answers = new ArrayList<>();
        answers.add(answer);
        answers.add(answer2);

        mockQuestion.setAnswers(answers);
        answer.setQuestion(mockQuestion);

        when(answerRepository.findByIdAndIsDeletedFalse(1L)).thenReturn(Optional.of(answer));
        when(questionService.findById(anyLong())).thenReturn(mockQuestion);

        boolean result=answerService.delete(1L);
        assertTrue(result);
        verify(answerRepository).delete(answer);
        assertFalse(mockQuestion.getAnswers().contains(answer));


    }

    @Test
    @DisplayName("Gets answers of questions successfully ")
    void testGetAnswersOfQuestion() {
        Question mockQuestion = new Question();
        mockQuestion.setId(1L);

        List<Answer> answers = new ArrayList<>();

        Answer answer = new Answer();
        answer.setId(100L);

        Answer answer2 = new Answer();
        answer.setId(200L);

        answer.setQuestion(mockQuestion);
        answer2.setQuestion(mockQuestion);

        answers.add(answer);
        answers.add(answer2);

        mockQuestion.setAnswers(answers);

        List<AnswerResponseDTO> expectedDtos = List.of(
                new AnswerResponseDTO(100L, "Answer 1", true),
                new AnswerResponseDTO(200L, "Answer 2", false)
        );

        when(questionService.findById(anyLong())).thenReturn(mockQuestion);
        when(answerMapper.toDto(answers)).thenReturn(expectedDtos);

        // Act
        List<AnswerResponseDTO> result = answerService.getAnswersOfQuestion(1L);

        // Assert
        assertEquals(expectedDtos, result);
        verify(questionService).findById(1L);
        verify(answerMapper).toDto(answers);



    }

    @Test
    @DisplayName("Found all  answers by Id successfully")
    void findAllById() {
        //Arrange
        Answer answer1 = new Answer();
        answer1.setId(100L);

        Answer answer2 = new Answer();
        answer2.setId(200L);
        List<Answer> answers = new ArrayList<>();
        answers.add(answer1);
        answers.add(answer2);

        List<Long> idList = new ArrayList<>();
        idList.add(100L);
        idList.add(200L);
        when(answerRepository.findAllById(idList)).thenReturn(answers);

        //Act
        List<Answer> result = answerService.findAllById(idList);

        //Assert
        assertEquals(answers, result);
        verify(answerRepository).findAllById(idList);
    }

    @Test
    @DisplayName("Finds by answer Id successfully")
    void findById() {
        Answer answer = new Answer();
        answer.setId(100L);

        when(answerRepository.findById(anyLong())).thenReturn(Optional.of(answer));

        Answer result = answerService.findById(100L);

        assertEquals(answer, result);
        verify(answerRepository).findById(100L);
    }

    @Test
    @DisplayName("Finds all answers successfully")
    void findAllAnswer() {
        Answer answer1 = new Answer();
        answer1.setId(100L);

        Answer answer2 = new Answer();
        answer2.setId(200L);

        List<Answer> answers = new ArrayList<>();
        answers.add(answer1);
        answers.add(answer2);

        when(answerRepository.findAll()).thenReturn(answers);

        List<Answer> result = answerService.findAllAnswer();

        assertEquals(answers, result);

        verify(answerRepository).findAll();
    }

    @Test
    @DisplayName("Deletes answers successfully")
    void deleteAnswer() {
        Answer answer = new Answer();
        answer.setId(100L);

        doNothing().when(answerRepository).delete(answer);
        answerService.deleteAnswer(answer);

        verify(answerRepository).delete(answer);

    }

    @Test
    @DisplayName("Saves answer successfully")
    void saveAnswer() {
        Answer answer = new Answer();
        answer.setId(100L);

        when(answerRepository.save(any())).thenReturn(answer);
        answerService.saveAnswer(answer);
        verify(answerRepository,times(1)).save(answer);
    }

    @Test
    @DisplayName("Finds all by question id successfully")
    void findAllByQuestionId() {
        Answer answer = new Answer();
        answer.setId(100L);
        when(answerRepository.findAllByQuestionId(anyLong())).thenReturn(List.of(answer));
        List<Answer> result = answerService.findAllByQuestionId(100L);
        assertEquals(List.of(answer), result);
        verify(answerRepository).findAllByQuestionId(100L);
    }

    @Test
    @DisplayName("Return to dto successfully")
    void toDto() {
        Answer answer = new Answer();
        answer.setId(100L);

        AnswerResponseDTO answerResponseDTO = new AnswerResponseDTO(100L, "Answer 1", false);
        when(answerMapper.toDto(answer)).thenReturn(answerResponseDTO);

        AnswerResponseDTO result = answerService.toDto(answer);

        assertEquals(answerResponseDTO, result);


    }
}