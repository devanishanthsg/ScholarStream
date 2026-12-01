package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "users")
public class User {

    // ==========================================
    // ID
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // ==========================================
    // USERNAME
    // ==========================================

    @NotBlank(message = "Username is required")
    @Column(
            nullable = false,
            unique = true,
            length = 60
    )
    private String username;


    // ==========================================
    // PASSWORD
    // ==========================================

    @NotBlank(message = "Password is required")
    @JsonIgnore
    @Column(
            nullable = false,
            length = 255
    )
    private String password;


    // ==========================================
    // ACCOUNT STATUS
    //
    // true  = active account
    // false = deactivated account
    // ==========================================

    @Column(
            name = "active",
            nullable = false
    )
    private Boolean active = true;


    // ==========================================
    // FULL NAME
    // ==========================================

    @NotBlank(message = "Full name is required")
    @Column(
            nullable = false,
            length = 120
    )
    private String fullName;


    // ==========================================
    // EMAIL
    // ==========================================

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    @Column(
            nullable = false,
            unique = true,
            length = 120
    )
    private String email;


    // ==========================================
    // ROLE
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private ERole role = ERole.ROLE_USER;


    // ==========================================
    // DEFAULT VALUES BEFORE INSERT
    // ==========================================

    @PrePersist
    public void setDefaultValues() {

        if (active == null) {

            active = true;
        }

        if (role == null) {

            role = ERole.ROLE_USER;
        }
    }


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public User() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public User(
            String username,
            String password,
            String fullName,
            String email,
            ERole role
    ) {

        this.username =
                username;

        this.password =
                password;

        this.fullName =
                fullName;

        this.email =
                email;

        this.role =
                role != null
                        ? role
                        : ERole.ROLE_USER;

        this.active =
                true;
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

        this.id =
                id;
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

        this.username =
                username;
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

        this.password =
                password;
    }


    // ==========================================
    // ACTIVE
    // ==========================================

    public Boolean getActive() {

        return active;
    }


    public void setActive(
            Boolean active
    ) {

        this.active =
                active;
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

        this.fullName =
                fullName;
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

        this.email =
                email;
    }


    // ==========================================
    // ROLE
    // ==========================================

    public ERole getRole() {

        return role;
    }


    public void setRole(
            ERole role
    ) {

        this.role =
                role != null
                        ? role
                        : ERole.ROLE_USER;
    }


    // ==========================================
    // ROLES
    // ==========================================

    public enum ERole {

        ROLE_USER,

        ROLE_AUTHOR,

        ROLE_REVIEWER,

        ROLE_ADMIN
    }
}