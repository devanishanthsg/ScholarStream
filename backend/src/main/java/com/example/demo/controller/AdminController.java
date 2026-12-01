package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Paper;
import com.example.demo.model.Paper.PaperStatus;
import com.example.demo.model.User;
import com.example.demo.repository.PaperRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.PaperService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;


@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    // ==========================================
    // REPOSITORIES / SERVICES
    // ==========================================

    private final UserRepository userRepository;

    private final PaperRepository paperRepository;

    private final PaperService paperService;

    private final JdbcTemplate jdbcTemplate;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public AdminController(
            UserRepository userRepository,
            PaperRepository paperRepository,
            PaperService paperService,
            JdbcTemplate jdbcTemplate
    ) {

        this.userRepository =
                userRepository;

        this.paperRepository =
                paperRepository;

        this.paperService =
                paperService;

        this.jdbcTemplate =
                jdbcTemplate;
    }


    // ==========================================
    // GET ALL USERS
    //
    // GET /api/admin/users
    // ==========================================

    @GetMapping("/users")
    public List<User> getAllUsers() {

        return userRepository.findAll();
    }


    // ==========================================
    // DEACTIVATE USER
    //
    // PUT /api/admin/users/{id}/deactivate
    // ==========================================

    @PutMapping("/users/{id}/deactivate")
    public ResponseEntity<String> deactivateUser(
            @PathVariable Long id
    ) {

        try {

            User user =
                    userRepository
                            .findById(id)
                            .orElse(null);


            if (user == null) {

                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(
                                "User not found."
                        );
            }


            // ==================================
            // ALREADY INACTIVE
            // ==================================

            if (
                    Boolean.FALSE.equals(
                            user.getActive()
                    )
            ) {

                return ResponseEntity.ok(
                        "User account is already inactive."
                );
            }


            // ==================================
            // DEACTIVATE
            // ==================================

            user.setActive(
                    false
            );


            userRepository.saveAndFlush(
                    user
            );


            return ResponseEntity.ok(
                    "User account deactivated successfully."
            );


        } catch (Exception exception) {

            exception.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Failed to deactivate user: "
                                    + exception.getMessage()
                    );
        }
    }


    // ==========================================
    // ACTIVATE USER
    //
    // PUT /api/admin/users/{id}/activate
    // ==========================================

    @PutMapping("/users/{id}/activate")
    public ResponseEntity<String> activateUser(
            @PathVariable Long id
    ) {

        try {

            User user =
                    userRepository
                            .findById(id)
                            .orElse(null);


            if (user == null) {

                return ResponseEntity
                        .status(HttpStatus.NOT_FOUND)
                        .body(
                                "User not found."
                        );
            }


            // ==================================
            // ALREADY ACTIVE
            // ==================================

            if (
                    Boolean.TRUE.equals(
                            user.getActive()
                    )
            ) {

                return ResponseEntity.ok(
                        "User account is already active."
                );
            }


            // ==================================
            // ACTIVATE
            // ==================================

            user.setActive(
                    true
            );


            userRepository.saveAndFlush(
                    user
            );


            return ResponseEntity.ok(
                    "User account activated successfully."
            );


        } catch (Exception exception) {

            exception.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Failed to activate user: "
                                    + exception.getMessage()
                    );
        }
    }


    // ==========================================
    // DELETE USER
    //
    // DELETE /api/admin/users/{id}
    // ==========================================

    @DeleteMapping("/users/{id}")
    public ResponseEntity<String> deleteUser(
            @PathVariable Long id
    ) {

        User user =
                userRepository
                        .findById(id)
                        .orElse(null);


        // ======================================
        // USER NOT FOUND
        // ======================================

        if (user == null) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            "User not found."
                    );
        }


        try {

            // ==================================
            // DELETE USER
            // ==================================

            userRepository.delete(
                    user
            );


            userRepository.flush();


            return ResponseEntity.ok(
                    "User deleted successfully."
            );


        } catch (
                DataIntegrityViolationException exception
        ) {

            return ResponseEntity
                    .status(
                            HttpStatus.CONFLICT
                    )
                    .body(
                            "Cannot delete this user because the user has existing papers, comments, bookmarks, reviews or other related records. Deactivate the account instead."
                    );
        }
    }


    // ==========================================
    // DELETE PAPER
    //
    // DELETE /api/admin/papers/{id}
    //
    // ADMIN ONLY
    // ==========================================

    @DeleteMapping("/papers/{id}")
    @Transactional
    public ResponseEntity<String> deletePaper(
            @PathVariable Long id
    ) {

        // ======================================
        // CHECK PAPER EXISTS
        // ======================================

        if (
                !paperRepository.existsById(id)
        ) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(
                            "Paper not found."
                    );
        }


        try {

            // ==================================
            // DELETE BOOKMARKS
            //
            // bookmarks.paper_id -> papers.id
            // ==================================

            int bookmarksDeleted =
                    jdbcTemplate.update(

                            "DELETE FROM bookmarks WHERE paper_id = ?",

                            id
                    );


            // ==================================
            // DELETE COMMENTS
            //
            // comments.paper_id -> papers.id
            // ==================================

            int commentsDeleted =
                    jdbcTemplate.update(

                            "DELETE FROM comments WHERE paper_id = ?",

                            id
                    );


            // ==================================
            // DELETE OLD REVIEW TABLE
            //
            // review.paper_id -> papers.id
            // ==================================

            int reviewDeleted =
                    jdbcTemplate.update(

                            "DELETE FROM `review` WHERE paper_id = ?",

                            id
                    );


            // ==================================
            // DELETE REVIEWS TABLE
            //
            // reviews.paper_id -> papers.id
            // ==================================

            int reviewsDeleted =
                    jdbcTemplate.update(

                            "DELETE FROM `reviews` WHERE paper_id = ?",

                            id
                    );


            // ==================================
            // DELETE PAPER
            // ==================================

            int paperDeleted =
                    jdbcTemplate.update(

                            "DELETE FROM papers WHERE id = ?",

                            id
                    );


            // ==================================
            // VERIFY PAPER DELETE
            // ==================================

            if (paperDeleted == 0) {

                return ResponseEntity
                        .status(
                                HttpStatus.NOT_FOUND
                        )
                        .body(
                                "Paper not found."
                        );
            }


            // ==================================
            // DEBUG INFORMATION
            // ==================================

            System.out.println(
                    "Deleted paper ID: "
                            + id
            );

            System.out.println(
                    "Bookmarks deleted: "
                            + bookmarksDeleted
            );

            System.out.println(
                    "Comments deleted: "
                            + commentsDeleted
            );

            System.out.println(
                    "review rows deleted: "
                            + reviewDeleted
            );

            System.out.println(
                    "reviews rows deleted: "
                            + reviewsDeleted
            );


            return ResponseEntity.ok(
                    "Paper deleted successfully."
            );


        } catch (Exception exception) {

            // ==================================
            // PRINT REAL ERROR
            // ==================================

            System.err.println(
                    "ERROR deleting paper ID: "
                            + id
            );


            exception.printStackTrace();


            return ResponseEntity
                    .status(
                            HttpStatus.INTERNAL_SERVER_ERROR
                    )
                    .body(
                            "Failed to delete paper: "
                                    + exception.getMessage()
                    );
        }
    }


    // ==========================================
    // UPDATE PAPER STATUS
    //
    // PUT /api/admin/papers/{id}/status
    //
    // ?status=APPROVED
    // ?status=PENDING
    // ?status=REJECTED
    // ?status=FLAGGED
    // ==========================================

    @PutMapping("/papers/{id}/status")
    public ResponseEntity<String> updatePaperStatus(

            @PathVariable Long id,

            @RequestParam PaperStatus status
    ) {

        Paper paper =
                paperService.findPaper(
                        id
                );


        // ======================================
        // SET STATUS
        // ======================================

        paper.setStatus(
                status
        );


        // ======================================
        // KEEP FLAG DATA CONSISTENT
        // ======================================

        if (
                status ==
                        PaperStatus.FLAGGED
        ) {

            paper.setFlagged(
                    true
            );


        } else {

            paper.setFlagged(
                    false
            );


            paper.setFlagReason(
                    null
            );
        }


        // ======================================
        // SAVE
        // ======================================

        paperService.savePaper(
                paper
        );


        return ResponseEntity.ok(
                "Paper status updated to "
                        + status
        );
    }


    // ==========================================
    // ADMIN REPORT
    //
    // GET /api/admin/reports
    // ==========================================

    @GetMapping("/reports")
    public ResponseEntity<
            Map<String, Object>
            > getReports() {

        Map<String, Object> report =
                new LinkedHashMap<>();


        // ======================================
        // TOTAL USERS
        // ======================================

        report.put(

                "totalUsers",

                userRepository.count()
        );


        // ======================================
        // TOTAL PAPERS
        // ======================================

        report.put(

                "totalPapers",

                paperRepository.count()
        );


        // ======================================
        // PENDING PAPERS
        // ======================================

        report.put(

                "pendingPapers",

                paperRepository
                        .countByStatus(
                                PaperStatus.PENDING
                        )
        );


        // ======================================
        // APPROVED PAPERS
        // ======================================

        report.put(

                "approvedPapers",

                paperRepository
                        .countByStatus(
                                PaperStatus.APPROVED
                        )
        );


        // ======================================
        // REJECTED PAPERS
        // ======================================

        report.put(

                "rejectedPapers",

                paperRepository
                        .countByStatus(
                                PaperStatus.REJECTED
                        )
        );


        // ======================================
        // FLAGGED PAPERS
        // ======================================

        report.put(

                "flaggedPapers",

                paperRepository
                        .countByStatus(
                                PaperStatus.FLAGGED
                        )
        );


        return ResponseEntity.ok(
                report
        );
    }
}