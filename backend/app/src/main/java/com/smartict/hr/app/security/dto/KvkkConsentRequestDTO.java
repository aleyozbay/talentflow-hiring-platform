package com.smartict.hr.app.security.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class KvkkConsentRequestDTO {
    private boolean accepted;
    private String username;
    private String password;
}