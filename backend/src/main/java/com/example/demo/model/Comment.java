package com.example.demo.model;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "comments")
public class Comment {

    // ==========================================
    // ID
    // ==========================================

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;


    // ==========================================
    // COMMENT CONTENT
    // ==========================================

    @NotBlank(
            message = "Comment cannot be empty"
    )
    @Column(
            nullable = false,
            columnDefinition = "TEXT"
    )
    private String content;


    // ==========================================
    // CREATED AT
    // ==========================================

    @Column(
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;


    // ==========================================
    // USER
    // ==========================================

    @ManyToOne(
            fetch = FetchType.EAGER,
            optional = false
    )
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User user;


    // ==========================================
    // PAPER
    //
    // Ignore paper during JSON serialization
    // to prevent recursive response.
    // ==========================================

    @JsonIgnore
    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "paper_id",
            nullable = false
    )
    private Paper paper;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public Comment() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public Comment(
            String content,
            LocalDateTime createdAt,
            User user,
            Paper paper
    ) {

        this.content =
                content;

        this.createdAt =
                createdAt;

        this.user =
                user;

        this.paper =
                paper;
    }


    // ==========================================
    // PRE PERSIST
    // ==========================================

    @PrePersist
    public void onCreate() {

        if (createdAt == null) {

            createdAt =
                    LocalDateTime.now();
        }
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
    // CONTENT
    // ==========================================

    public String getContent() {

        return content;
    }


    public void setContent(
            String content
    ) {

        this.content =
                content;
    }


    // ==========================================
    // CREATED AT
    // ==========================================

    public LocalDateTime getCreatedAt() {

        return createdAt;
    }


    public void setCreatedAt(
            LocalDateTime createdAt
    ) {

        this.createdAt =
                createdAt;
    }


    // ==========================================
    // USER
    // ==========================================

    public User getUser() {

        return user;
    }


    public void setUser(
            User user
    ) {

        this.user =
                user;
    }


    // ==========================================
    // PAPER
    // ==========================================

    public Paper getPaper() {

        return paper;
    }


    public void setPaper(
            Paper paper
    ) {

        this.paper =
                paper;
    }
}