package com.example.demo.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "review")
public class Review {

    // ==========================================
    // ID
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // ==========================================
    // REVIEW COMMENTS
    // ==========================================

    @Column(columnDefinition = "TEXT")
    private String comments;


    // ==========================================
    // RATING
    // ==========================================

    private Integer rating;


    // ==========================================
    // REVIEW STATUS
    // ==========================================

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private ReviewStatus status;


    // ==========================================
    // REVIEWER
    // ==========================================

    @ManyToOne(
            fetch = FetchType.EAGER,
            optional = false
    )
    @JoinColumn(
            name = "reviewer_id",
            nullable = false
    )
    private User reviewer;


    // ==========================================
    // PAPER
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

    public Review() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public Review(
            String comments,
            Integer rating,
            ReviewStatus status,
            User reviewer,
            Paper paper
    ) {

        this.comments = comments;
        this.rating = rating;
        this.status = status;
        this.reviewer = reviewer;
        this.paper = paper;
    }


    // ==========================================
    // ID
    // ==========================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }


    // ==========================================
    // COMMENTS
    // ==========================================

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }


    // ==========================================
    // RATING
    // ==========================================

    public Integer getRating() {
        return rating;
    }

    public void setRating(Integer rating) {
        this.rating = rating;
    }


    // ==========================================
    // STATUS
    // ==========================================

    public ReviewStatus getStatus() {
        return status;
    }

    public void setStatus(ReviewStatus status) {
        this.status = status;
    }


    // ==========================================
    // REVIEWER
    // ==========================================

    public User getReviewer() {
        return reviewer;
    }

    public void setReviewer(User reviewer) {
        this.reviewer = reviewer;
    }


    // ==========================================
    // PAPER
    // ==========================================

    public Paper getPaper() {
        return paper;
    }

    public void setPaper(Paper paper) {
        this.paper = paper;
    }


    // ==========================================
    // REVIEW STATUS ENUM
    // ==========================================

    public enum ReviewStatus {

        APPROVED,

        REJECTED
    }
}