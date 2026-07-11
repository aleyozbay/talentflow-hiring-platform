package com.smartict.hr.app.topic.mapper;

import com.smartict.hr.app.topic.dto.TopicRequestDTO;
import com.smartict.hr.app.topic.dto.TopicResponseDTO;
import com.smartict.hr.app.topic.entity.Topic;
import com.smartict.hr.base.mapper.BaseMapper;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface TopicMapper extends BaseMapper<Topic, TopicRequestDTO, TopicResponseDTO> {
}
