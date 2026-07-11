package com.smartict.hr.app.questiontopic.service;

import com.smartict.hr.app.questiontopic.dto.QuestionTopicRequestDTO;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicResponseDTO;
import com.smartict.hr.app.questiontopic.entity.QuestionTopic;
import com.smartict.hr.app.questiontopic.mapper.QuestionTopicMapper;
import com.smartict.hr.app.questiontopic.repository.QuestionTopicRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuestionTopicServiceImplTest {
    @Mock
    private QuestionTopicService questionTopicService;
    @Mock
    private  QuestionTopicMapper questionTopicMapper;
    @Mock
    private  QuestionTopicRepository questionTopicRepository;

    @InjectMocks
    private QuestionTopicServiceImpl questionTopicServiceImpl;

    @Test
    void createQuestionTopic() {
        QuestionTopic questionTopic = new QuestionTopic();
        QuestionTopicRequestDTO dto = new QuestionTopicRequestDTO();
        QuestionTopicResponseDTO  responseDTO = new QuestionTopicResponseDTO();
        responseDTO.setQuestionId(2);
        responseDTO.setTopicId(2);
        dto.setQuestionId(1);
        dto.setTopicId(1);
        questionTopic.setId(1L);

        when(questionTopicMapper.toEntity(dto)).thenReturn(questionTopic);
        when(questionTopicMapper.toDto(questionTopic)).thenReturn(responseDTO);
        QuestionTopicResponseDTO result= questionTopicServiceImpl.create(dto);

        assertNotNull(result);
        assertEquals(responseDTO, result);
        assertEquals(responseDTO.getQuestionId(), result.getQuestionId());
        assertEquals(responseDTO.getTopicId(), result.getTopicId());

        verify(questionTopicMapper).toEntity(dto);
        verify(questionTopicRepository).save(questionTopic);
        verify(questionTopicMapper).toDto(questionTopic);


    }

}