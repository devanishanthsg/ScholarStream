package com.example.demo.model;

import java.time.LocalDateTime;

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

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "papers")
public class Paper {

    // ==========================================
    // ID
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // ==========================================
    // TITLE
    // ==========================================

    @NotBlank(message = "Paper title is required")
    @Column(
            nullable = false,
            length = 255
    )
    private String title;


    // ==========================================
    // ABSTRACT
    // ==========================================

    @NotBlank(message = "Abstract is required")
    @Column(
            nullable = false,
            columnDefinition = "TEXT"
    )
    private String abstractText;


    // ==========================================
    // PDF FILE NAME
    // ==========================================

    @Column(length = 500)
    private String fileUrl;


    // ==========================================
    // UPLOAD DATE
    // ==========================================

    @Column(nullable = false)
    private LocalDateTime uploadDate;


    // ==========================================
    // VERSION
    // ==========================================

    @Column(length = 30)
    private String version = "1.0";


    // ==========================================
    // PAPER STATUS
    // ==========================================

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private PaperStatus status = PaperStatus.PENDING;


    // ==========================================
    // AUTHOR
    // ==========================================

    @ManyToOne(
            fetch = FetchType.EAGER,
            optional = false
    )
    @JoinColumn(
            name = "author_id",
            nullable = false
    )
    private User author;


    // ==========================================
    // CATEGORY
    // ==========================================

    @ManyToOne(
            fetch = FetchType.EAGER,
            optional = false
    )
    @JoinColumn(
            name = "category_id",
            nullable = false
    )
    private Category category;


    // ==========================================
    // KEYWORDS
    // ==========================================

    @Column(length = 500)
    private String keywords;


    // ==========================================
    // PUBLICATION YEAR
    // ==========================================

    private Integer publicationYear;


    // ==========================================
    // JOURNAL
    // ==========================================

    @Column(length = 255)
    private String journal;


    // ==========================================
    // FLAG
    // ==========================================

    @Column(nullable = false)
    private boolean isFlagged = false;


    // ==========================================
    // FLAG REASON
    // ==========================================

    @Column(columnDefinition = "TEXT")
    private String flagReason;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public Paper() {
    }


    // ==========================================
    // FULL CONSTRUCTOR
    // ==========================================

    public Paper(
            String title,
            String abstractText,
            String fileUrl,
            LocalDateTime uploadDate,
            String version,
            PaperStatus status,
            User author,
            Category category,
            String keywords,
            Integer publicationYear,
            String journal,
            boolean isFlagged,
            String flagReason
    ) {

        this.title = title;
        this.abstractText = abstractText;
        this.fileUrl = fileUrl;
        this.uploadDate = uploadDate;

        this.version =
                version != null && !version.isBlank()
                        ? version
                        : "1.0";

        this.status =
                status != null
                        ? status
                        : PaperStatus.PENDING;

        this.author = author;
        this.category = category;
        this.keywords = keywords;
        this.publicationYear = publicationYear;
        this.journal = journal;
        this.isFlagged = isFlagged;
        this.flagReason = flagReason;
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
    // TITLE
    // ==========================================

    public String getTitle() {
        return title;
    }

    public void setTitle(
            String title
    ) {
        this.title = title;
    }


    // ==========================================
    // ABSTRACT
    // ==========================================

    public String getAbstractText() {
        return abstractText;
    }

    public void setAbstractText(
            String abstractText
    ) {
        this.abstractText = abstractText;
    }


    // ==========================================
    // FILE URL
    // ==========================================

    public String getFileUrl() {
        return fileUrl;
    }

    public void setFileUrl(
            String fileUrl
    ) {
        this.fileUrl = fileUrl;
    }


    // ==========================================
    // UPLOAD DATE
    // ==========================================

    public LocalDateTime getUploadDate() {
        return uploadDate;
    }

    public void setUploadDate(
            LocalDateTime uploadDate
    ) {
        this.uploadDate = uploadDate;
    }


    // ==========================================
    // VERSION
    // ==========================================

    public String getVersion() {
        return version;
    }

    public void setVersion(
            String version
    ) {

        this.version =
                version != null && !version.isBlank()
                        ? version
                        : "1.0";
    }


    // ==========================================
    // STATUS
    // ==========================================

    public PaperStatus getStatus() {
        return status;
    }

    public void setStatus(
            PaperStatus status
    ) {

        this.status =
                status != null
                        ? status
                        : PaperStatus.PENDING;
    }


    // ==========================================
    // AUTHOR
    // ==========================================

    public User getAuthor() {
        return author;
    }

    public void setAuthor(
            User author
    ) {
        this.author = author;
    }


    // ==========================================
    // CATEGORY
    // ==========================================

    public Category getCategory() {
        return category;
    }

    public void setCategory(
            Category category
    ) {
        this.category = category;
    }


    // ==========================================
    // KEYWORDS
    // ==========================================

    public String getKeywords() {
        return keywords;
    }

    public void setKeywords(
            String keywords
    ) {
        this.keywords = keywords;
    }


    // ==========================================
    // PUBLICATION YEAR
    // ==========================================

    public Integer getPublicationYear() {
        return publicationYear;
    }

    public void setPublicationYear(
            Integer publicationYear
    ) {
        this.publicationYear = publicationYear;
    }


    // ==========================================
    // JOURNAL
    // ==========================================

    public String getJournal() {
        return journal;
    }

    public void setJournal(
            String journal
    ) {
        this.journal = journal;
    }


    // ==========================================
    // FLAGGED
    // ==========================================

    public boolean isFlagged() {
        return isFlagged;
    }

    public void setFlagged(
            boolean flagged
    ) {
        isFlagged = flagged;
    }


    // ==========================================
    // FLAG REASON
    // ==========================================

    public String getFlagReason() {
        return flagReason;
    }

    public void setFlagReason(
            String flagReason
    ) {
        this.flagReason = flagReason;
    }


    // ==========================================
    // PAPER STATUS ENUM
    // ==========================================

    public enum PaperStatus {

        PENDING,

        APPROVED,

        REJECTED,

        FLAGGED
    }
}