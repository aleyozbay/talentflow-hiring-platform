package com.smartict.hr.app.application.dto;

import com.smartict.hr.app.application.constant.ApplicationStatusEnum;
import com.smartict.hr.base.dto.RequestDTO;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;
import java.util.List;

@Getter
@Setter
public class ApplicationRequestDTO extends RequestDTO {
    private String applicationTitle;
    private Date applicationDate;
    private Long applicationType;
    private ApplicationStatusEnum applicationStatus;
    private String applicationDetails;
    private List<Long> candidates;
}
