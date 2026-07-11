package com.smartict.hr.app.evaluationGroup.controller;

import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListRequestDTO;
import com.smartict.hr.app.evaluationGroup.dto.EvaluationItemListResponseDTO;
import com.smartict.hr.base.controller.BaseController;
import com.smartict.hr.base.service.BaseService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("api/evaluation-item-list")
public class EvaluationItemListController extends BaseController<EvaluationItemListRequestDTO, EvaluationItemListResponseDTO> {


    public EvaluationItemListController(BaseService<EvaluationItemListRequestDTO, EvaluationItemListResponseDTO> service) {
        super(service);
    }
    // Bu controller temel CRUD işlemleri için BaseController üzerinden çalışır

}
