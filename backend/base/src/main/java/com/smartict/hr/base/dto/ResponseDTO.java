package com.smartict.hr.base.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public abstract class ResponseDTO{

    private Long id;

    private LocalDateTime created_at;

    private LocalDateTime updated_at;

    private String created_by;

    private String updated_by;

    private Integer version;

    private boolean isDeleted;
}
