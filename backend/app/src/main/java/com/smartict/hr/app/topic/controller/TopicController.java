package com.smartict.hr.app.topic.controller;


import com.smartict.hr.app.topic.dto.TopicRequestDTO;
import com.smartict.hr.app.topic.dto.TopicResponseDTO;
import com.smartict.hr.app.topic.service.TopicServiceImpl;
import com.smartict.hr.base.controller.BaseController;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/topic")
public class TopicController extends BaseController<TopicRequestDTO, TopicResponseDTO> {
    private final TopicServiceImpl topicService;

    public TopicController(TopicServiceImpl topicService) {
        super(topicService);
        this.topicService = topicService;
    }



}
