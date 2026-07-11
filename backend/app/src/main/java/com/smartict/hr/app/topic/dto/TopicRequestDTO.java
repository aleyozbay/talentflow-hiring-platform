package com.smartict.hr.app.topic.dto;

import com.smartict.hr.base.dto.RequestDTO;
import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TopicRequestDTO extends RequestDTO {
    private String questionType;
}
