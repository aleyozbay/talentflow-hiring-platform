package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.entity.QuestionExamList;
import com.smartict.hr.app.question.repository.QuestionExamListRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;


import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuestionExamListServiceImplTest {
    @Mock
    private QuestionExamListRepository questionExamListRepository;

    @InjectMocks
    private QuestionExamListServiceImpl questionExamListService;

    @Test
    void testDeleteQuestionExamListByExamId() {
        long examId = 1L;


        questionExamListService.deleteQuestionExamListByExamId(examId);


        verify(questionExamListRepository, times(1)).deleteByExamId(examId);
    }

    @Test
    void testReadAllQue() {
        QuestionExamList q1 = new QuestionExamList();
        q1.setExamId(1L);
        q1.setQuestionId(101L);

        QuestionExamList q2 = new QuestionExamList();
        q2.setExamId(1L);
        q2.setQuestionId(102L);

        QuestionExamList q3 = new QuestionExamList();
        q3.setExamId(2L);
        q3.setQuestionId(103L);

        when(questionExamListRepository.findAll()).thenReturn(Arrays.asList(q1, q2, q3));

        List<Long> result = questionExamListService.readAllQue(1L);

        assertEquals(2, result.size());
        assertTrue(result.contains(101L));
        assertTrue(result.contains(102L));
        assertFalse(result.contains(103L));
    }

    @Test
    void testGetNumberOfQuestions() {
        QuestionExamList q1 = new QuestionExamList();
        q1.setExamId(1L);
        q1.setQuestionId(101L);

        QuestionExamList q2 = new QuestionExamList();
        q2.setExamId(1L);
        q2.setQuestionId(102L);

        when(questionExamListRepository.findAll()).thenReturn(Arrays.asList(q1, q2));

        Integer count = questionExamListService.getNumberOfQuestions(1L);

        assertEquals(2, count);
    }

    @Test
    void testFindByExamIdAndQuestionId() {
        QuestionExamList q = new QuestionExamList();
        q.setExamId(1L);
        q.setQuestionId(101L);

        when(questionExamListRepository.findByExamIdAndQuestionId(1L, 101L)).thenReturn(q);

        QuestionExamList result = questionExamListService.findByExamIdAndQuestionId(1L, 101L);

        assertNotNull(result);
        assertEquals(1L, result.getExamId());
        assertEquals(101L, result.getQuestionId());
    }

    @Test
    void testFindByQuestionId() {
        QuestionExamList q1 = new QuestionExamList();
        q1.setExamId(1L);
        q1.setQuestionId(101L);

        QuestionExamList q2 = new QuestionExamList();
        q2.setExamId(2L);
        q2.setQuestionId(101L);

        when(questionExamListRepository.findByQuestionId(101L)).thenReturn(Arrays.asList(q1, q2));

        List<QuestionExamList> result = questionExamListService.findByQuestionId(101L);

        assertEquals(2, result.size());
        assertTrue(result.contains(q1));
        assertTrue(result.contains(q2));
    }

}