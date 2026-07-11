package com.smartict.hr.app.application.dto;


import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ApplicationUpdateDTO {
    private String applicationTitle;
    private String status;
    private Long applicationId;
}
