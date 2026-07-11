package com.smartict.hr.app.questiontopic.mapper;

import com.smartict.hr.app.question.entity.Question;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicRequestDTO;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicResponseDTO;
import com.smartict.hr.app.questiontopic.entity.QuestionTopic;
import com.smartict.hr.app.topic.entity.Topic;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface QuestionTopicMapper extends BaseMapper<QuestionTopic, QuestionTopicRequestDTO, QuestionTopicResponseDTO> {
    @Override
    @Mapping(source = "question.id", target = "questionId")
    @Mapping(source = "topic.id", target = "topicId")
    QuestionTopicResponseDTO toDto(QuestionTopic entity);

    @Mapping(target = "question", expression = "java(mapQuestion(dto.getQuestionId()))")
    @Mapping(target = "topic", expression = "java(mapTopic(dto.getTopicId()))")
    QuestionTopic toEntity(QuestionTopicRequestDTO dto);

    default Question mapQuestion(Long id) {
        if (id == null) return null;
        Question question = new Question();
        question.setId(id);
        return question;
    }

    default Topic mapTopic(Long id) {
        if (id == null) return null;
        Topic topic = new Topic();
        topic.setId(id);
        return topic;
    }
}
