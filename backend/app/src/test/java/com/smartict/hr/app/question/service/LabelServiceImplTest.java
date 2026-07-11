package com.smartict.hr.app.question.service;

import com.smartict.hr.app.question.entity.Label;
import com.smartict.hr.app.question.repository.LabelRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;


import java.util.Arrays;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LabelServiceImplTest {
    @Mock
    private LabelRepository labelRepository;

    @InjectMocks
    private LabelServiceImpl labelService;

    @Test
    @DisplayName("Finds by id successfully")
    void findById_LabelExists() {
        Label label = new Label();
        label.setId(1L);
        label.setName("Test");

        when(labelRepository.findById(1L)).thenReturn(Optional.of(label));

        Label result = labelService.findById(1L);

        assertNotNull(result);
        assertEquals(label, result);
        assertEquals(1L, result.getId().longValue());
        assertEquals("Test", result.getName());

    }
    @Test
    void findById_LabelDoesNotExist() {
        when(labelRepository.findById(1L)).thenReturn(Optional.empty());

        EntityNotFoundException exception = assertThrows(EntityNotFoundException.class, () -> {
            labelService.findById(1L);
        });

        assertEquals("Personnel with id 1 not found", exception.getMessage());
    }
    @Test
    void findAllById_LabelsExist() {
        Label label1 = new Label();
        label1.setId(1L);
        Label label2 = new Label();
        label2.setId(2L);

        when(labelRepository.findById(1L)).thenReturn(Optional.of(label1));
        when(labelRepository.findById(2L)).thenReturn(Optional.of(label2));

        List<Label> result = labelService.findAllById(Arrays.asList(1L, 2L));

        assertEquals(2, result.size());
        assertTrue(result.contains(label1));
        assertTrue(result.contains(label2));
    }
    @Test
    void findAllById_LabelDoesNotExist_ThrowsException() {
        when(labelRepository.findById(1L)).thenReturn(Optional.empty());


        List<Long> ids = List.of(1L);


        assertThrows(NoSuchElementException.class, () -> labelService.findAllById(ids));
    }






}