package com.example.demo.dto;

import java.util.List;

public class JwtResponse {

    // ==========================================
    // JWT TOKEN
    // ==========================================

    private String token;


    // ==========================================
    // TOKEN TYPE
    // ==========================================

    private String type = "Bearer";


    // ==========================================
    // USER ID
    // ==========================================

    private Long id;


    // ==========================================
    // USERNAME
    // ==========================================

    private String username;


    // ==========================================
    // EMAIL
    // ==========================================

    private String email;


    // ==========================================
    // USER ROLES
    // ==========================================

    private List<String> roles;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public JwtResponse() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public JwtResponse(
            String token,
            Long id,
            String username,
            String email,
            List<String> roles
    ) {

        this.token = token;
        this.id = id;
        this.username = username;
        this.email = email;
        this.roles = roles;
    }


    // ==========================================
    // TOKEN
    // ==========================================

    public String getToken() {
        return token;
    }

    public void setToken(
            String token
    ) {
        this.token = token;
    }


    // ==========================================
    // TYPE
    // ==========================================

    public String getType() {
        return type;
    }

    public void setType(
            String type
    ) {
        this.type = type;
    }


    // ==========================================
    // ID
    // ==========================================

    public Long getId() {
        return id;
    }

    public void setId(
            Long id
    ) {
        this.id = id;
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
    // ROLES
    // ==========================================

    public List<String> getRoles() {
        return roles;
    }

    public void setRoles(
            List<String> roles
    ) {
        this.roles = roles;
    }
}