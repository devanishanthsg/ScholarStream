package com.example.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "bookmarks")
public class Bookmark {

    // ==========================================
    // ID
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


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
    // ==========================================

    @ManyToOne(
            fetch = FetchType.EAGER,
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

    public Bookmark() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public Bookmark(
            User user,
            Paper paper
    ) {
        this.user = user;
        this.paper = paper;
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
    // USER
    // ==========================================

    public User getUser() {
        return user;
    }

    public void setUser(
            User user
    ) {
        this.user = user;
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
        this.paper = paper;
    }
}