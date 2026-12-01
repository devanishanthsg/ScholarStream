package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Comment;

@Repository
public interface CommentRepository
        extends JpaRepository<Comment, Long> {

    // ==========================================
    // COMMENTS FOR PAPER
    // ==========================================

    List<Comment> findByPaper_IdOrderByCreatedAtAsc(
            Long paperId
    );


    // ==========================================
    // DELETE COMMENTS WHEN PAPER IS DELETED
    // ==========================================

    void deleteByPaper_Id(
            Long paperId
    );
}