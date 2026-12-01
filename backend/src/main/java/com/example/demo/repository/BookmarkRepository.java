package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Bookmark;

@Repository
public interface BookmarkRepository
        extends JpaRepository<Bookmark, Long> {


    // ==========================================
    // GET ALL BOOKMARKS OF ONE USER
    // ==========================================

    List<Bookmark> findByUser_Id(
            Long userId
    );


    // ==========================================
    // FIND BOOKMARK BY USER + PAPER
    // ==========================================

    Optional<Bookmark> findByUser_IdAndPaper_Id(
            Long userId,
            Long paperId
    );


    // ==========================================
    // DELETE ONE BOOKMARK
    // ==========================================

    void deleteByUser_IdAndPaper_Id(
            Long userId,
            Long paperId
    );


    // ==========================================
    // DELETE ALL BOOKMARKS FOR A PAPER
    //
    // Used when admin deletes a paper.
    // ==========================================

    void deleteByPaper_Id(
            Long paperId
    );
}