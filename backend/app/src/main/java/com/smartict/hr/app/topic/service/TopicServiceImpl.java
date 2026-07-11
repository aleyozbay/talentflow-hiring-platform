package com.smartict.hr.app.topic.service;

import com.smartict.hr.app.topic.dto.TopicRequestDTO;
import com.smartict.hr.app.topic.dto.TopicResponseDTO;
import com.smartict.hr.app.topic.entity.Topic;
import com.smartict.hr.app.topic.mapper.TopicMapper;
import com.smartict.hr.app.topic.repository.TopicRepository;
import com.smartict.hr.base.service.BaseServiceImpl;
import org.springframework.stereotype.Service;

@Service("topic")
public class TopicServiceImpl extends BaseServiceImpl<Topic, TopicRequestDTO, TopicResponseDTO> implements TopicService {
    private final TopicMapper mapper;
    private final TopicRepository repository;

    public TopicServiceImpl(TopicRepository repository, TopicMapper mapper) {
        super(repository, mapper);
        this.mapper = mapper;
        this.repository = repository;
    }
    @Override
    public TopicResponseDTO create(TopicRequestDTO dto) {
        Topic topic = mapper.toEntity(dto);
        repository.save(topic);
        return mapper.toDto(topic);
    }
}
