package com.example.demo.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.exception.PaperNotFoundException;
import com.example.demo.model.Comment;
import com.example.demo.model.Paper;
import com.example.demo.model.Paper.PaperStatus;
import com.example.demo.model.User;
import com.example.demo.repository.CommentRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.PaperService;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentRepository commentRepository;

    private final PaperService paperService;

    private final UserRepository userRepository;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public CommentController(
            CommentRepository commentRepository,
            PaperService paperService,
            UserRepository userRepository
    ) {

        this.commentRepository =
                commentRepository;

        this.paperService =
                paperService;

        this.userRepository =
                userRepository;
    }


    // ==========================================
    // GET COMMENTS FOR PAPER
    //
    // Supports:
    //
    // GET /api/comments/15
    //
    // AND
    //
    // GET /api/comments/paper/15
    //
    // APPROVED:
    // Public can view comments
    //
    // PENDING / FLAGGED / REJECTED:
    // Reviewer/Admin can view comments
    // ==========================================

    @GetMapping({
            "/{paperId}",
            "/paper/{paperId}"
    })
    public List<Comment> getComments(
            @PathVariable
            Long paperId
    ) {

        // ======================================
        // FIND PAPER
        // ======================================

        Paper paper =
                paperService.findPaper(
                        paperId
                );


        // ======================================
        // APPROVED PAPER
        //
        // Everyone can view comments
        // ======================================

        if (paper.getStatus()
                == PaperStatus.APPROVED) {

            return commentRepository
                    .findByPaper_IdOrderByCreatedAtAsc(
                            paperId
                    );
        }


        // ======================================
        // NON-APPROVED PAPER
        //
        // Only Reviewer/Admin may view
        // ======================================

        if (!hasReviewAccess()) {

            throw new PaperNotFoundException(
                    "Approved paper not found with id: "
                            + paperId
            );
        }


        return commentRepository
                .findByPaper_IdOrderByCreatedAtAsc(
                        paperId
                );
    }


    // ==========================================
    // ADD COMMENT
    //
    // POST:
    //
    // /api/comments?paperId=1
    //
    // Older frontend may send:
    //
    // /api/comments?paperId=1&userId=2
    //
    // Only APPROVED papers can receive comments.
    // ==========================================

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> addComment(

            @RequestBody
            Comment commentRequest,

            @RequestParam
            Long paperId,

            @RequestParam(
                    value = "userId",
                    required = false
            )
            Long userId
    ) {

        // ======================================
        // CURRENT USER
        // ======================================

        User currentUser =
                getCurrentUser();


        // ======================================
        // OPTIONAL USER ID VALIDATION
        // ======================================

        if (userId != null
                && !userId.equals(
                        currentUser.getId()
                )) {

            throw new IllegalArgumentException(
                    "User id does not match authenticated user."
            );
        }


        // ======================================
        // VALIDATE REQUEST
        // ======================================

        if (commentRequest == null
                || commentRequest.getContent() == null
                || commentRequest
                        .getContent()
                        .isBlank()) {

            throw new IllegalArgumentException(
                    "Comment content is required."
            );
        }


        String content =
                commentRequest
                        .getContent()
                        .trim();


        // ======================================
        // COMMENT LENGTH
        // ======================================

        if (content.length() > 2000) {

            throw new IllegalArgumentException(
                    "Comment must not exceed 2000 characters."
            );
        }


        // ======================================
        // FIND PAPER
        // ======================================

        Paper paper =
                paperService.findPaper(
                        paperId
                );


        // ======================================
        // COMMENT ONLY APPROVED PAPER
        // ======================================

        if (paper.getStatus()
                != PaperStatus.APPROVED) {

            throw new PaperNotFoundException(
                    "Approved paper not found with id: "
                            + paperId
            );
        }


        // ======================================
        // CREATE COMMENT
        // ======================================

        Comment comment =
                new Comment();


        comment.setContent(
                content
        );


        comment.setCreatedAt(
                LocalDateTime.now()
        );


        comment.setUser(
                currentUser
        );


        comment.setPaper(
                paper
        );


        // ======================================
        // SAVE
        // ======================================

        Comment savedComment =
                commentRepository.save(
                        comment
                );


        commentRepository.flush();


        System.out.println(
                "Comment added successfully. ID: "
                        + savedComment.getId()
        );


        return ResponseEntity.ok(
                "Comment added"
        );
    }


    // ==========================================
    // DELETE COMMENT
    //
    // DELETE /api/comments/{id}
    //
    // OWNER OR ADMIN
    // ==========================================

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> deleteComment(
            @PathVariable
            Long id
    ) {

        // ======================================
        // FIND COMMENT
        // ======================================

        Comment comment =
                commentRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Comment not found with id: "
                                                        + id
                                        )
                        );


        // ======================================
        // CURRENT USER
        // ======================================

        User currentUser =
                getCurrentUser();


        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        // ======================================
        // CHECK ADMIN
        // ======================================

        boolean isAdmin =
                authentication != null
                        &&
                        authentication
                                .getAuthorities()
                                .stream()
                                .anyMatch(
                                        authority ->
                                                authority
                                                        .getAuthority()
                                                        .equals(
                                                                "ROLE_ADMIN"
                                                        )
                                );


        // ======================================
        // CHECK COMMENT OWNER
        // ======================================

        boolean isOwner =
                comment.getUser() != null
                        &&
                        comment
                                .getUser()
                                .getId()
                                .equals(
                                        currentUser.getId()
                                );


        // ======================================
        // DENY UNAUTHORIZED DELETE
        // ======================================

        if (!isOwner
                && !isAdmin) {

            throw new IllegalArgumentException(
                    "You are not allowed to delete this comment."
            );
        }


        // ======================================
        // DELETE
        // ======================================

        commentRepository.delete(
                comment
        );


        commentRepository.flush();


        return ResponseEntity.ok(
                "Comment deleted"
        );
    }


    // ==========================================
    // REVIEWER / ADMIN CHECK
    // ==========================================

    private boolean hasReviewAccess() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (authentication == null
                || !authentication.isAuthenticated()) {

            return false;
        }


        return authentication
                .getAuthorities()
                .stream()
                .anyMatch(
                        authority -> {

                            String role =
                                    authority
                                            .getAuthority();


                            return role.equals(
                                    "ROLE_REVIEWER"
                            )
                                    ||
                                    role.equals(
                                            "ROLE_ADMIN"
                                    );
                        }
                );
    }


    // ==========================================
    // CURRENT AUTHENTICATED USER
    // ==========================================

    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication
                        .getName()
                        .equals(
                                "anonymousUser"
                        )) {

            throw new IllegalArgumentException(
                    "Authentication is required."
            );
        }


        return userRepository
                .findByUsername(
                        authentication.getName()
                )
                .orElseThrow(
                        () ->
                                new IllegalArgumentException(
                                        "Authenticated user not found."
                                )
                );
    }
}