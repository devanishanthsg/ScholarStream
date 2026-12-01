package com.example.demo.controller;

import java.nio.file.Path;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.dto.PaperDTO;
import com.example.demo.exception.PaperConflictException;
import com.example.demo.exception.PaperNotFoundException;
import com.example.demo.model.Category;
import com.example.demo.model.Paper;
import com.example.demo.model.Paper.PaperStatus;
import com.example.demo.model.User;
import com.example.demo.repository.CategoryRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.FileStorageService;
import com.example.demo.service.PaperService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/papers")
@CrossOrigin(
        origins = "*",
        maxAge = 3600
)
@SecurityRequirement(
        name = "bearerAuth"
)
public class PaperController {


    // ==========================================
    // DEPENDENCIES
    // ==========================================

    @Autowired
    private PaperService paperService;


    @Autowired
    private UserRepository userRepository;


    @Autowired
    private CategoryRepository categoryRepository;


    @Autowired
    private FileStorageService fileStorageService;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public PaperController() {
    }


    // ==========================================
    // UPLOAD PAPER
    //
    // POST /api/papers/upload
    // ==========================================

    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @Operation(
            summary = "Upload Research Paper"
    )
    @PreAuthorize(
            "hasRole('AUTHOR') or hasRole('ADMIN')"
    )
    public ResponseEntity<String> uploadPaper(

            @RequestParam("file")
            MultipartFile file,

            @RequestParam("title")
            String title,

            @RequestParam("abstractText")
            String abstractText,

            @RequestParam("categoryId")
            Long categoryId,

            @RequestParam(
                    value = "journal",
                    required = false
            )
            String journal,

            @RequestParam(
                    value = "keywords",
                    required = false
            )
            String keywords,

            @RequestParam(
                    value = "publicationYear",
                    required = false
            )
            Integer publicationYear,

            @RequestParam(
                    value = "version",
                    defaultValue = "1.0"
            )
            String version
    ) {

        validatePaperMetadata(
                title,
                abstractText,
                publicationYear
        );


        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (authentication == null) {

            throw new IllegalArgumentException(
                    "Authentication required."
            );
        }


        User author =
                userRepository
                        .findByUsername(
                                authentication.getName()
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Author account not found."
                                        )
                        );


        Category category =
                categoryRepository
                        .findById(
                                categoryId
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Category not found with id: "
                                                        + categoryId
                                        )
                        );


        String storedFileName =
                fileStorageService
                        .storeFile(
                                file
                        );


        try {

            Paper paper =
                    new Paper();


            paper.setTitle(
                    title.trim()
            );


            paper.setAbstractText(
                    abstractText.trim()
            );


            paper.setCategory(
                    category
            );


            paper.setJournal(
                    cleanOptional(
                            journal
                    )
            );


            paper.setKeywords(
                    cleanOptional(
                            keywords
                    )
            );


            paper.setPublicationYear(
                    publicationYear
            );


            paper.setVersion(
                    version == null
                            || version.isBlank()
                            ? "1.0"
                            : version.trim()
            );


            paper.setAuthor(
                    author
            );


            paper.setFileUrl(
                    storedFileName
            );


            paper.setStatus(
                    PaperStatus.PENDING
            );


            paper.setUploadDate(
                    LocalDateTime.now()
            );


            paperService.savePaper(
                    paper
            );


            return ResponseEntity.ok(
                    "Paper uploaded successfully! It is now pending review."
            );


        } catch (Exception exception) {

            fileStorageService.deleteFile(
                    storedFileName
            );

            throw exception;
        }
    }


    // ==========================================
    // CREATE PAPER METADATA
    //
    // POST /api/papers
    // ==========================================

    @PostMapping
    @Operation(
            summary = "Create Paper"
    )
    @PreAuthorize(
            "hasRole('AUTHOR') or hasRole('ADMIN')"
    )
    public ResponseEntity<Paper> createPaper(

            @Valid
            @RequestBody
            PaperDTO dto
    ) {

        validatePaperMetadata(
                dto.getTitle(),
                dto.getAbstractText(),
                dto.getPublicationYear()
        );


        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (authentication == null) {

            throw new IllegalArgumentException(
                    "Authentication required."
            );
        }


        User author =
                userRepository
                        .findByUsername(
                                authentication.getName()
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Author account not found."
                                        )
                        );


        Category category =
                categoryRepository
                        .findById(
                                dto.getCategoryId()
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Category not found with id: "
                                                        + dto.getCategoryId()
                                        )
                        );


        Paper paper =
                new Paper();


        paper.setTitle(
                dto.getTitle().trim()
        );


        paper.setAbstractText(
                dto.getAbstractText().trim()
        );


        paper.setCategory(
                category
        );


        paper.setJournal(
                cleanOptional(
                        dto.getJournal()
                )
        );


        paper.setKeywords(
                cleanOptional(
                        dto.getKeywords()
                )
        );


        paper.setPublicationYear(
                dto.getPublicationYear()
        );


        paper.setVersion(
                dto.getVersion() == null
                        || dto.getVersion().isBlank()
                        ? "1.0"
                        : dto.getVersion().trim()
        );


        paper.setAuthor(
                author
        );


        paper.setStatus(
                PaperStatus.PENDING
        );


        paper.setUploadDate(
                LocalDateTime.now()
        );


        Paper savedPaper =
                paperService.savePaper(
                        paper
                );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        savedPaper
                );
    }


    // ==========================================
    // GET APPROVED PAPERS
    //
    // GET /api/papers
    // ==========================================

    @GetMapping
    public List<Paper> getApprovedPapers() {

        return paperService
                .getApprovedPapers();
    }


    // ==========================================
    // GET ALL PAPERS FOR REVIEW
    //
    // GET /api/papers/all
    //
    // REVIEWER / ADMIN
    // ==========================================

    @GetMapping("/all")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public List<Paper> getAllPapers() {

        return paperService
                .getAllPapers();
    }


    // ==========================================
    // GET ANY PAPER FOR REVIEW
    //
    // IMPORTANT FIX
    //
    // GET /api/papers/review/{id}
    //
    // Allows REVIEWER / ADMIN to view:
    //
    // PENDING
    // FLAGGED
    // APPROVED
    // REJECTED
    // ==========================================

    @GetMapping("/review/{id}")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public ResponseEntity<Paper> getPaperForReview(

            @PathVariable
            Long id
    ) {

        try {

            Paper paper =
                    paperService
                            .findPaper(
                                    id
                            );


            return ResponseEntity.ok(
                    paper
            );


        } catch (Exception exception) {

            return ResponseEntity
                    .notFound()
                    .build();
        }
    }


    // ==========================================
    // GET CURRENT AUTHOR'S PAPERS
    //
    // GET /api/papers/my
    // ==========================================

    @GetMapping("/my")
    @PreAuthorize(
            "hasRole('AUTHOR') or hasRole('ADMIN')"
    )
    public List<Paper> getMyPapers() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (authentication == null) {

            throw new IllegalArgumentException(
                    "Authentication required."
            );
        }


        return paperService
                .getAuthorPapers(
                        authentication.getName()
                );
    }


    // ==========================================
    // SEARCH APPROVED PAPERS
    //
    // GET /api/papers/search/app?q=...
    // ==========================================

    @GetMapping("/search/app")
    public List<Paper> searchPaper(

            @RequestParam("q")
            String query
    ) {

        return paperService
                .searchPaper(
                        query
                );
    }


    // ==========================================
    // CREATE CATEGORY
    //
    // POST /api/papers/category
    // ==========================================

    @PostMapping("/category")
    @PreAuthorize(
            "hasRole('ADMIN')"
    )
    public ResponseEntity<Category> createCategory(

            @Valid
            @RequestBody
            Category category
    ) {

        String categoryName =
                category
                        .getName()
                        .trim();


        if (categoryRepository
                .existsByName(
                        categoryName
                )) {

            throw new PaperConflictException(
                    "Category already exists: "
                            + categoryName
            );
        }


        category.setName(
                categoryName
        );


        Category savedCategory =
                categoryRepository.save(
                        category
                );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        savedCategory
                );
    }


    // ==========================================
    // PAPERS BY CATEGORY
    //
    // GET /api/papers/category/{id}
    // ==========================================

    @GetMapping("/category/{id}")
    public List<Paper> getPaperByCategory(

            @PathVariable
            Long id
    ) {

        return paperService
                .getCategoryPapers(
                        id
                );
    }


    // ==========================================
    // GET CATEGORIES
    //
    // GET /api/papers/category/all
    // ==========================================

    @GetMapping("/category/all")
    public List<Category> getAllCategories() {

        return paperService
                .getAllCategories();
    }


    // ==========================================
    // PUBLIC DOWNLOAD
    //
    // APPROVED PAPERS ONLY
    //
    // GET /api/papers/download/{id}
    // ==========================================

    @GetMapping("/download/{id}")
    public ResponseEntity<?> downloadPaper(

            @PathVariable
            Long id
    ) {

        return paperService
                .downloadPaper(
                        id
                );
    }


    // ==========================================
    // REVIEWER PDF DOWNLOAD / PREVIEW
    //
    // IMPORTANT FIX
    //
    // GET /api/papers/review/download/{id}
    //
    // Allows REVIEWER / ADMIN to inspect
    // PENDING and FLAGGED PDFs.
    // ==========================================

    @GetMapping("/review/download/{id}")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public ResponseEntity<?> downloadPaperForReview(

            @PathVariable
            Long id
    ) {

        try {

            // ==================================
            // FIND PAPER WITHOUT APPROVED CHECK
            // ==================================

            Paper paper =
                    paperService
                            .findPaper(
                                    id
                            );


            String storedFileName =
                    paper.getFileUrl();


            // ==================================
            // DATABASE HAS NO FILE NAME
            // ==================================

            if (storedFileName == null
                    || storedFileName.isBlank()) {

                return ResponseEntity
                        .notFound()
                        .build();
            }


            // ==================================
            // PHYSICAL FILE DOES NOT EXIST
            // ==================================

            if (!fileStorageService
                    .fileExists(
                            storedFileName
                    )) {

                return ResponseEntity
                        .notFound()
                        .build();
            }


            // ==================================
            // LOAD PDF
            // ==================================

            Path filePath =
                    fileStorageService
                            .loadFileAsPath(
                                    storedFileName
                            );


            Resource resource =
                    new UrlResource(
                            filePath.toUri()
                    );


            if (!resource.exists()
                    || !resource.isReadable()) {

                return ResponseEntity
                        .notFound()
                        .build();
            }


            // ==================================
            // RETURN PDF
            // ==================================

            return ResponseEntity
                    .ok()
                    .contentType(
                            MediaType.APPLICATION_PDF
                    )
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "inline; filename=\"paper-"
                                    + id
                                    + ".pdf\""
                    )
                    .body(
                            resource
                    );


        } catch (Exception exception) {

            exception.printStackTrace();


            return ResponseEntity
                    .notFound()
                    .build();
        }
    }


    // ==========================================
    // GET PUBLIC PAPER BY ID
    //
    // APPROVED ONLY
    //
    // GET /api/papers/{id}
    // ==========================================

    @GetMapping("/{id}")
    public Paper getPaper(

            @PathVariable
            Long id
    ) {

        Paper paper =
                paperService
                        .findPaper(
                                id
                        );


        // ======================================
        // PUBLIC MUST ONLY SEE APPROVED PAPER
        // ======================================

        if (paper.getStatus()
                != PaperStatus.APPROVED) {

            throw new PaperNotFoundException(
                    "Approved paper not found with id: "
                            + id
            );
        }


        return paper;
    }


    // ==========================================
    // STATISTICS
    //
    // GET /api/papers/stats
    // ==========================================

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>>
    getStats() {

        return ResponseEntity.ok(
                paperService.getStats()
        );
    }


    // ==========================================
    // UPDATE PAPER
    //
    // PUT /api/papers/{id}
    // ==========================================

    @PutMapping("/{id}")
    @PreAuthorize(
            "hasRole('AUTHOR') or hasRole('ADMIN')"
    )
    public ResponseEntity<Paper> updatePaper(

            @PathVariable
            Long id,

            @Valid
            @RequestBody
            PaperDTO dto
    ) {

        validatePaperMetadata(
                dto.getTitle(),
                dto.getAbstractText(),
                dto.getPublicationYear()
        );


        Paper updatedPaper =
                new Paper();


        updatedPaper.setTitle(
                dto.getTitle().trim()
        );


        updatedPaper.setAbstractText(
                dto.getAbstractText().trim()
        );


        updatedPaper.setKeywords(
                cleanOptional(
                        dto.getKeywords()
                )
        );


        updatedPaper.setVersion(
                dto.getVersion() == null
                        || dto.getVersion().isBlank()
                        ? "1.0"
                        : dto.getVersion().trim()
        );


        updatedPaper.setJournal(
                cleanOptional(
                        dto.getJournal()
                )
        );


        updatedPaper.setPublicationYear(
                dto.getPublicationYear()
        );


        Category category =
                categoryRepository
                        .findById(
                                dto.getCategoryId()
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Category not found with id: "
                                                        + dto.getCategoryId()
                                        )
                        );


        updatedPaper.setCategory(
                category
        );


        Paper savedPaper =
                paperService
                        .updatePaper(
                                id,
                                updatedPaper
                        );


        return ResponseEntity.ok(
                savedPaper
        );
    }


    // ==========================================
    // DELETE PAPER
    //
    // DELETE /api/papers/{id}
    // ==========================================

    @DeleteMapping("/{id}")
    @PreAuthorize(
            "hasRole('ADMIN')"
    )
    public ResponseEntity<String> deletePaper(

            @PathVariable
            Long id
    ) {

        paperService.deletePaper(
                id
        );


        return ResponseEntity.ok(
                "Paper deleted successfully."
        );
    }


    // ==========================================
    // FLAG PAPER
    //
    // POST /api/papers/{id}/flag
    // ==========================================

    @PostMapping("/{id}/flag")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public ResponseEntity<Paper> flagPaper(

            @PathVariable
            Long id,

            @RequestParam
            String reason
    ) {

        if (reason == null
                || reason.isBlank()) {

            throw new IllegalArgumentException(
                    "Flag reason is required."
            );
        }


        Paper paper =
                paperService
                        .flagPaper(
                                id,
                                reason.trim()
                        );


        return ResponseEntity.ok(
                paper
        );
    }


    // ==========================================
    // VALIDATE PAPER METADATA
    // ==========================================

    private void validatePaperMetadata(

            String title,
            String abstractText,
            Integer publicationYear
    ) {

        if (title == null
                || title.isBlank()) {

            throw new IllegalArgumentException(
                    "Paper title is required."
            );
        }


        if (abstractText == null
                || abstractText.isBlank()) {

            throw new IllegalArgumentException(
                    "Paper abstract is required."
            );
        }


        if (publicationYear != null) {

            int currentYear =
                    LocalDate
                            .now()
                            .getYear();


            if (publicationYear < 1900
                    || publicationYear > currentYear) {

                throw new IllegalArgumentException(
                        "Publication year must be between 1900 and "
                                + currentYear
                                + "."
                );
            }
        }
    }


    // ==========================================
    // CLEAN OPTIONAL STRING
    // ==========================================

    private String cleanOptional(
            String value
    ) {

        if (value == null
                || value.isBlank()) {

            return null;
        }


        return value.trim();
    }
}