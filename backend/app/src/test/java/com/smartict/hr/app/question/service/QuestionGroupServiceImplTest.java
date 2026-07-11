package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.entity.QuestionGroup;
import com.smartict.hr.app.question.repository.QuestionGroupRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;


import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuestionGroupServiceImplTest {
    @Mock
    private QuestionGroupRepository questionGroupRepository;

    @InjectMocks
    private QuestionGroupServiceImpl questionGroupService;

    @Test
    void findById_QuestionGroupsExists() {
        QuestionGroup questionGroup = new QuestionGroup();
        questionGroup.setId(1L);

        when(questionGroupRepository.findById(questionGroup.getId())).thenReturn(Optional.of(questionGroup));

        QuestionGroup result = questionGroupService.findById(questionGroup.getId());

        assertNotNull(result);
        assertEquals(questionGroup, result);


    }
    @Test
    void findById_QuestionGroupsDoesntExists() {
        when(questionGroupRepository.findById(1L)).thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            questionGroupService.findById(1L);
        });

        assertEquals("QuestionGroup not found", exception.getMessage());
    }

}