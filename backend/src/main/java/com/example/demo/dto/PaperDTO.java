package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class PaperDTO {

    // ==========================================
    // TITLE
    // ==========================================

    @NotBlank(message = "Title is required")
    @Size(
            max = 255,
            message = "Title must not exceed 255 characters"
    )
    private String title;


    // ==========================================
    // ABSTRACT
    // ==========================================

    @NotBlank(message = "Abstract is required")
    private String abstractText;


    // ==========================================
    // CATEGORY
    // ==========================================

    @NotNull(message = "Category is required")
    private Long categoryId;


    // ==========================================
    // JOURNAL
    // ==========================================

    @Size(
            max = 255,
            message = "Journal must not exceed 255 characters"
    )
    private String journal;


    // ==========================================
    // KEYWORDS
    // ==========================================

    @Size(
            max = 500,
            message = "Keywords must not exceed 500 characters"
    )
    private String keywords;


    // ==========================================
    // PUBLICATION YEAR
    // ==========================================

    private Integer publicationYear;


    // ==========================================
    // VERSION
    // ==========================================

    @Size(
            max = 30,
            message = "Version must not exceed 30 characters"
    )
    private String version;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public PaperDTO() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public PaperDTO(
            String title,
            String abstractText,
            Long categoryId,
            String journal,
            String keywords,
            Integer publicationYear,
            String version
    ) {

        this.title = title;
        this.abstractText = abstractText;
        this.categoryId = categoryId;
        this.journal = journal;
        this.keywords = keywords;
        this.publicationYear = publicationYear;
        this.version = version;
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
    // CATEGORY
    // ==========================================

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(
            Long categoryId
    ) {
        this.categoryId = categoryId;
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
    // VERSION
    // ==========================================

    public String getVersion() {
        return version;
    }

    public void setVersion(
            String version
    ) {
        this.version = version;
    }
}