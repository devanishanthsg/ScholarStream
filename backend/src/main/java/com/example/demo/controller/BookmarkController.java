package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.exception.PaperConflictException;
import com.example.demo.exception.PaperNotFoundException;
import com.example.demo.model.Bookmark;
import com.example.demo.model.Paper;
import com.example.demo.model.Paper.PaperStatus;
import com.example.demo.model.User;
import com.example.demo.repository.BookmarkRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.PaperService;

@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final BookmarkRepository bookmarkRepository;

    private final UserRepository userRepository;

    private final PaperService paperService;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public BookmarkController(
            BookmarkRepository bookmarkRepository,
            UserRepository userRepository,
            PaperService paperService
    ) {

        this.bookmarkRepository = bookmarkRepository;
        this.userRepository = userRepository;
        this.paperService = paperService;
    }


    // ==========================================
    // GET CURRENT USER'S BOOKMARKS
    //
    // GET /api/bookmarks
    //
    // Older frontend may use:
    // GET /api/bookmarks?userId=1
    //
    // userId is accepted for compatibility,
    // but JWT user is the trusted identity.
    // ==========================================

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<Bookmark> getBookmarks(

            @RequestParam(
                    value = "userId",
                    required = false
            )
            Long userId
    ) {

        User currentUser =
                getCurrentUser();


        if (userId != null
                && !userId.equals(
                        currentUser.getId()
                )) {

            throw new IllegalArgumentException(
                    "User id does not match authenticated user."
            );
        }


        return bookmarkRepository
                .findByUser_Id(
                        currentUser.getId()
                );
    }


    // ==========================================
    // ADD BOOKMARK
    //
    // POST /api/bookmarks/{paperId}
    //
    // Older frontend may send:
    // ?userId=1
    // ==========================================

    @PostMapping("/{paperId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> addBookmark(

            @PathVariable
            Long paperId,

            @RequestParam(
                    value = "userId",
                    required = false
            )
            Long userId
    ) {

        User currentUser =
                getCurrentUser();


        // ======================================
        // OLD FRONTEND COMPATIBILITY CHECK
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
        // PAPER MUST EXIST
        // ======================================

        Paper paper =
                paperService.findPaper(
                        paperId
                );


        // Users should bookmark only papers
        // available in the public repository.

        if (paper.getStatus()
                != PaperStatus.APPROVED) {

            throw new PaperNotFoundException(
                    "Approved paper not found with id: "
                            + paperId
            );
        }


        // ======================================
        // PREVENT DUPLICATE BOOKMARK
        // ======================================

        if (bookmarkRepository
                .findByUser_IdAndPaper_Id(
                        currentUser.getId(),
                        paperId
                )
                .isPresent()) {

            throw new PaperConflictException(
                    "Already bookmarked"
            );
        }


        // ======================================
        // CREATE BOOKMARK
        // ======================================

        Bookmark bookmark =
                new Bookmark();


        bookmark.setUser(
                currentUser
        );


        bookmark.setPaper(
                paper
        );


        bookmarkRepository.save(
                bookmark
        );


        return ResponseEntity.ok(
                "Bookmarked successfully"
        );
    }


    // ==========================================
    // DELETE BOOKMARK
    //
    // DELETE /api/bookmarks/{id}
    //
    // OWNER OR ADMIN
    // ==========================================

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> deleteBookmark(
            @PathVariable
            Long id
    ) {

        Bookmark bookmark =
                bookmarkRepository
                        .findById(id)
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Bookmark not found with id: "
                                                        + id
                                        )
                        );


        User currentUser =
                getCurrentUser();


        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        boolean isAdmin =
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


        boolean isOwner =
                bookmark.getUser() != null
                        && bookmark
                                .getUser()
                                .getId()
                                .equals(
                                        currentUser.getId()
                                );


        if (!isOwner && !isAdmin) {

            throw new IllegalArgumentException(
                    "You are not allowed to delete this bookmark."
            );
        }


        bookmarkRepository.delete(
                bookmark
        );


        return ResponseEntity.ok(
                "Bookmark removed"
        );
    }


    // ==========================================
    // REMOVE BOOKMARK USING PAPER ID
    //
    // DELETE /api/bookmarks/paper/{paperId}
    //
    // Helpful for a bookmark toggle button.
    // ==========================================

    @DeleteMapping("/paper/{paperId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> deleteBookmarkByPaper(
            @PathVariable
            Long paperId
    ) {

        User currentUser =
                getCurrentUser();


        Bookmark bookmark =
                bookmarkRepository
                        .findByUser_IdAndPaper_Id(
                                currentUser.getId(),
                                paperId
                        )
                        .orElseThrow(
                                () ->
                                        new IllegalArgumentException(
                                                "Bookmark not found."
                                        )
                        );


        bookmarkRepository.delete(
                bookmark
        );


        return ResponseEntity.ok(
                "Bookmark removed"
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
                || !authentication.isAuthenticated()) {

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