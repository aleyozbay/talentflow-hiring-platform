package com.smartict.hr.app.personnel.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MenuItemCountResponseDTO
{
    private long personnelCount;
    private long candidateCount;
    private long examCount;
    private long questionCount;
    private long evaluationCount;
    private long meetingCount;
    private long applicationCount;
}
