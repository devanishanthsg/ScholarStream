package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.exception.PaperConflictException;
import com.example.demo.model.Paper;
import com.example.demo.model.Paper.PaperStatus;
import com.example.demo.model.Review;
import com.example.demo.model.Review.ReviewStatus;
import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.PaperService;
import com.example.demo.service.ReviewService;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    private final PaperService paperService;

    private final UserRepository userRepository;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public ReviewController(
            ReviewService reviewService,
            PaperService paperService,
            UserRepository userRepository
    ) {

        this.reviewService = reviewService;
        this.paperService = paperService;
        this.userRepository = userRepository;
    }


    // ==========================================
    // GET ALL REVIEWS
    //
    // GET /api/reviews
    //
    // REVIEWER / ADMIN
    // ==========================================

    @GetMapping
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public List<Review> getAllReviews() {

        return reviewService.getAllReviews();
    }


    // ==========================================
    // GET REVIEWS FOR ONE PAPER
    //
    // GET /api/reviews/paper/{paperId}
    // ==========================================

    @GetMapping("/paper/{paperId}")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public List<Review> getReviewsByPaper(
            @PathVariable
            Long paperId
    ) {

        paperService.findPaper(
                paperId
        );

        return reviewService
                .getReviewsByPaper(
                        paperId
                );
    }


    // ==========================================
    // GET CURRENT REVIEWER'S REVIEWS
    //
    // GET /api/reviews/my
    // ==========================================

    @GetMapping("/my")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public List<Review> getMyReviews() {

        User reviewer =
                getCurrentUser();

        return reviewService
                .getReviewsByReviewer(
                        reviewer.getId()
                );
    }


    // ==========================================
    // SUBMIT REVIEW
    //
    // POST /api/reviews?paperId=1
    //
    // reviewerId remains optional so the
    // previous frontend request still works.
    //
    // The backend does NOT trust reviewerId.
    // Reviewer identity comes from JWT.
    // ==========================================

    @PostMapping
    @Transactional
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public ResponseEntity<String> submitReview(

            @RequestBody
            Review reviewRequest,

            @RequestParam
            Long paperId,

            @RequestParam(
                    value = "reviewerId",
                    required = false
            )
            Long reviewerId
    ) {

        Paper paper =
                paperService.findPaper(
                        paperId
                );


        User reviewer =
                getCurrentUser();


        // ======================================
        // BACKWARD-COMPATIBILITY SECURITY CHECK
        //
        // Older frontend sends reviewerId.
        // It must match the logged-in reviewer.
        // ======================================

        if (reviewerId != null
                && !reviewerId.equals(
                        reviewer.getId()
                )) {

            throw new IllegalArgumentException(
                    "Reviewer id does not match authenticated user."
            );
        }


        // ======================================
        // VALIDATE REVIEW STATUS
        // ======================================

        if (reviewRequest.getStatus() == null) {

            throw new IllegalArgumentException(
                    "Review status is required."
            );
        }


        // ======================================
        // PREVENT DUPLICATE REVIEW
        // ======================================

        if (reviewService
                .findReview(
                        paperId,
                        reviewer.getId()
                )
                .isPresent()) {

            throw new PaperConflictException(
                    "You have already reviewed this paper."
            );
        }


        // ======================================
        // ATTACH TRUSTED ENTITIES
        //
        // Ignore paper/reviewer objects that may
        // have been sent by the frontend.
        // ======================================

        reviewRequest.setPaper(
                paper
        );

        reviewRequest.setReviewer(
                reviewer
        );


        reviewService.saveReview(
                reviewRequest
        );


        // ======================================
        // UPDATE PAPER WORKFLOW STATUS
        // ======================================

        if (reviewRequest.getStatus()
                == ReviewStatus.APPROVED) {

            paper.setStatus(
                    PaperStatus.APPROVED
            );

        } else {

            paper.setStatus(
                    PaperStatus.REJECTED
            );
        }


        /*
         * If a previously flagged paper is
         * formally reviewed, the review decision
         * becomes its new state.
         */

        paper.setFlagged(
                false
        );

        paper.setFlagReason(
                null
        );


        paperService.savePaper(
                paper
        );


        return ResponseEntity.ok(
                "Review submitted and paper status updated."
        );
    }


    // ==========================================
    // DELETE REVIEW
    //
    // DELETE /api/reviews/{id}
    //
    // REVIEWER / ADMIN
    // ==========================================

    @DeleteMapping("/{id}")
    @PreAuthorize(
            "hasRole('REVIEWER') or hasRole('ADMIN')"
    )
    public ResponseEntity<String> deleteReview(
            @PathVariable
            Long id
    ) {

        reviewService.deleteReview(
                id
        );


        return ResponseEntity.ok(
                "Review deleted successfully"
        );
    }


    // ==========================================
    // GET CURRENT AUTHENTICATED USER
    // ==========================================

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new IllegalArgumentException(
                    "Authenticated reviewer is required."
            );
        }


        return userRepository
                .findByUsername(
                        authentication.getName()
                )
                .orElseThrow(
                        () ->
                                new IllegalArgumentException(
                                        "Authenticated reviewer account not found."
                                )
                );
    }
}