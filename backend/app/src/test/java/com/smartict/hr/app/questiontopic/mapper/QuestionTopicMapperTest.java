package com.smartict.hr.app.questiontopic.mapper;

import static org.junit.jupiter.api.Assertions.*;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicRequestDTO;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicResponseDTO;
import com.smartict.hr.app.questiontopic.entity.QuestionTopic;
import com.smartict.hr.app.topic.entity.Topic;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;


class QuestionTopicMapperTest {

    private QuestionTopicMapper mapper;

    @BeforeEach
    void setUp() {
        mapper = Mappers.getMapper(QuestionTopicMapper.class);
    }

    @Test
    void testToDto() {
        QuestionTopic entity = new QuestionTopic();
        Question question = new Question();
        question.setId(10L);
        Topic topic = new Topic();
        topic.setId(20L);

        entity.setId(1L);
        entity.setQuestion(question);
        entity.setTopic(topic);

        QuestionTopicResponseDTO dto = mapper.toDto(entity);

        assertNotNull(dto);
        assertEquals(10L, dto.getQuestionId());
        assertEquals(20L, dto.getTopicId());
    }

    @Test
    void testToEntity() {
        QuestionTopicRequestDTO dto = new QuestionTopicRequestDTO();
        dto.setQuestionId(10L);
        dto.setTopicId(20L);

        QuestionTopic entity = mapper.toEntity(dto);

        assertNotNull(entity);
        assertNotNull(entity.getQuestion());
        assertEquals(10L, entity.getQuestion().getId());
        assertNotNull(entity.getTopic());
        assertEquals(20L, entity.getTopic().getId());
    }

    @Test
    void testMapQuestionWithNull() {
        assertNull(mapper.mapQuestion(null));
    }

    @Test
    void testMapTopicWithNull() {
        assertNull(mapper.mapTopic(null));
    }
}
