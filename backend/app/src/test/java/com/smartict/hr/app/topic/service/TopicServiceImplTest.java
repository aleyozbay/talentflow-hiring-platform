package com.smartict.hr.app.topic.service;

import static org.junit.jupiter.api.Assertions.*;

import com.smartict.hr.app.topic.dto.TopicRequestDTO;
import com.smartict.hr.app.topic.dto.TopicResponseDTO;
import com.smartict.hr.app.topic.entity.Topic;
import com.smartict.hr.app.topic.mapper.TopicMapper;
import com.smartict.hr.app.topic.repository.TopicRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TopicServiceImplTest {

    @Mock
    private TopicRepository repository;

    @Mock
    private TopicMapper mapper;

    @InjectMocks
    private TopicServiceImpl topicService;

    @Test
    void testCreateTopic() {
        // Arrange
        TopicRequestDTO requestDTO = new TopicRequestDTO();
        requestDTO.setQuestionType("Multiple Choice");

        Topic topicEntity = new Topic();
        topicEntity.setQuestionType("Multiple Choice");

        TopicResponseDTO responseDTO = new TopicResponseDTO();
        responseDTO.setQuestionType("Multiple Choice");

        when(mapper.toEntity(requestDTO)).thenReturn(topicEntity);
        when(repository.save(topicEntity)).thenReturn(topicEntity);
        when(mapper.toDto(topicEntity)).thenReturn(responseDTO);

        // Act
        TopicResponseDTO result = topicService.create(requestDTO);

        // Assert
        assertNotNull(result);
        assertEquals("Multiple Choice", result.getQuestionType());

        verify(mapper, times(1)).toEntity(requestDTO);
        verify(repository, times(1)).save(topicEntity);
        verify(mapper, times(1)).toDto(topicEntity);
    }
}