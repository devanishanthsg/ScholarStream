package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Paper;
import com.example.demo.model.Paper.PaperStatus;

@Repository
public interface PaperRepository
        extends JpaRepository<Paper, Long> {


    // ==========================================
    // FIND PAPERS BY STATUS
    //
    // APPROVED / PENDING / REJECTED / FLAGGED
    // ==========================================

    List<Paper> findByStatus(
            PaperStatus status
    );


    // ==========================================
    // COUNT PAPERS BY STATUS
    // ==========================================

    long countByStatus(
            PaperStatus status
    );


    // ==========================================
    // PAPERS BY CATEGORY + STATUS
    // ==========================================

    List<Paper> findByCategory_IdAndStatus(
            Long categoryId,
            PaperStatus status
    );


    // ==========================================
    // PAPERS BY AUTHOR ID
    // ==========================================

    List<Paper> findByAuthor_IdOrderByUploadDateDesc(
            Long authorId
    );


    // ==========================================
    // PAPERS BY AUTHOR USERNAME
    //
    // Used by:
    //
    // GET /api/papers/my
    // ==========================================

    List<Paper> findByAuthor_UsernameOrderByUploadDateDesc(
            String username
    );


    // ==========================================
    // INTERNAL SEARCH QUERY
    //
    // Search:
    // title
    // keywords
    // abstract
    //
    // Status is supplied as a parameter instead
    // of hard-coding the enum inside JPQL.
    // ==========================================

    @Query("""
            SELECT p
            FROM Paper p
            WHERE p.status = :status
              AND (
                    LOWER(p.title)
                        LIKE LOWER(CONCAT('%', :query, '%'))

                 OR LOWER(COALESCE(p.keywords, ''))
                        LIKE LOWER(CONCAT('%', :query, '%'))

                 OR LOWER(p.abstractText)
                        LIKE LOWER(CONCAT('%', :query, '%'))
              )
            ORDER BY p.uploadDate DESC
            """)
    List<Paper> searchPapersByStatus(

            @Param("query")
            String query,

            @Param("status")
            PaperStatus status
    );


    // ==========================================
    // PUBLIC APPROVED SEARCH
    //
    // PaperService can continue calling:
    //
    // searchApprovedPapers(query)
    // ==========================================

    default List<Paper> searchApprovedPapers(
            String query
    ) {

        return searchPapersByStatus(
                query,
                PaperStatus.APPROVED
        );
    }
}