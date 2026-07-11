package com.smartict.hr.app.questiontopic.service;

import com.smartict.hr.app.questiontopic.dto.QuestionTopicRequestDTO;
import com.smartict.hr.app.questiontopic.dto.QuestionTopicResponseDTO;
import com.smartict.hr.app.questiontopic.entity.QuestionTopic;
import com.smartict.hr.app.questiontopic.mapper.QuestionTopicMapper;
import com.smartict.hr.app.questiontopic.repository.QuestionTopicRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.stereotype.Service;

@Service("questiontopic")
public class QuestionTopicServiceImpl extends BaseServiceImpl<QuestionTopic,QuestionTopicRequestDTO, QuestionTopicResponseDTO> implements QuestionTopicService {
    private final QuestionTopicMapper mapper;
    private final QuestionTopicRepository repository;
    public QuestionTopicServiceImpl(QuestionTopicRepository repository, QuestionTopicMapper mapper) {
        super(repository, mapper);
        this.mapper = mapper;
        this.repository = repository;
    }

    // Yeni bi QuestionTopic oluşturur, kaydeder ve DTO olarak döndürür
    @Override
    public QuestionTopicResponseDTO create(QuestionTopicRequestDTO dto) {
        QuestionTopic questionTopic = mapper.toEntity(dto);
        repository.save(questionTopic);
        return mapper.toDto(questionTopic);
    }
}
