package com.example.demo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    // ==========================================
    // USERNAME
    // ==========================================

    @NotBlank(message = "Username is required")
    @Size(
            min = 3,
            max = 60,
            message = "Username must be between 3 and 60 characters"
    )
    private String username;


    // ==========================================
    // PASSWORD
    // ==========================================

    @NotBlank(message = "Password is required")
    @Size(
            min = 6,
            max = 100,
            message = "Password must contain at least 6 characters"
    )
    private String password;


    // ==========================================
    // FULL NAME
    // ==========================================

    @NotBlank(message = "Full name is required")
    @Size(
            max = 120,
            message = "Full name must not exceed 120 characters"
    )
    private String fullName;


    // ==========================================
    // EMAIL
    // ==========================================

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Size(
            max = 120,
            message = "Email must not exceed 120 characters"
    )
    private String email;


    // ==========================================
    // ROLE
    //
    // Expected frontend values:
    // USER
    // AUTHOR
    // REVIEWER
    // ADMIN
    // ==========================================

    private String role;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public RegisterRequest() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public RegisterRequest(
            String username,
            String password,
            String fullName,
            String email,
            String role
    ) {

        this.username = username;
        this.password = password;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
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


    // ==========================================
    // FULL NAME
    // ==========================================

    public String getFullName() {
        return fullName;
    }

    public void setFullName(
            String fullName
    ) {
        this.fullName = fullName;
    }


    // ==========================================
    // EMAIL
    // ==========================================

    public String getEmail() {
        return email;
    }

    public void setEmail(
            String email
    ) {
        this.email = email;
    }


    // ==========================================
    // ROLE
    // ==========================================

    public String getRole() {
        return role;
    }

    public void setRole(
            String role
    ) {
        this.role = role;
    }
}