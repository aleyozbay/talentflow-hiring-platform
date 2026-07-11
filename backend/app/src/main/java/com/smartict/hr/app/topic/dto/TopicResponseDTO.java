package com.smartict.hr.app.topic.dto;

import com.smartict.hr.base.dto.ResponseDTO;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TopicResponseDTO extends ResponseDTO {
    private String questionType;
}
