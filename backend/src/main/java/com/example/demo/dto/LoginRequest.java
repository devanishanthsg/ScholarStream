package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    // ==========================================
    // USERNAME
    // ==========================================

    @NotBlank(message = "Username is required")
    private String username;


    // ==========================================
    // PASSWORD
    // ==========================================

    @NotBlank(message = "Password is required")
    private String password;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public LoginRequest() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public LoginRequest(
            String username,
            String password
    ) {

        this.username = username;
        this.password = password;
    }


    // ==========================================
    // USERNAME
    // ==========================================

    public String getUsername() {
        return username;
    }

    public void setUsername(
            String username
    ) {
        this.username = username;
    }


    // ==========================================
    // PASSWORD
    // ==========================================

    public String getPassword() {
        return password;
    }

    public void setPassword(
            String password
    ) {
        this.password = password;
    }
}