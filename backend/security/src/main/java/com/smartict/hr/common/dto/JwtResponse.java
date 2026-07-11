package com.smartict.hr.common.dto;

public class JwtResponse {
    private String token;         // access token (12 saat)
    private String refreshToken;  // refresh token (7 gün)

    public JwtResponse() {}

    public JwtResponse(String token) {
        this.token = token;
    }

    public JwtResponse(String token, String refreshToken) {
        this.token = token;
        this.refreshToken = refreshToken;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getRefreshToken() { return refreshToken; }
    public void setRefreshToken(String refreshToken) { this.refreshToken = refreshToken; }
}

