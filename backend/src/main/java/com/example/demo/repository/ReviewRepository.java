package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Review;

@Repository
public interface ReviewRepository
        extends JpaRepository<Review, Long> {

    // ==========================================
    // GET ALL REVIEWS FOR A PAPER
    // ==========================================

    List<Review> findByPaper_Id(
            Long paperId
    );


    // ==========================================
    // GET ALL REVIEWS BY ONE REVIEWER
    // ==========================================

    List<Review> findByReviewer_Id(
            Long reviewerId
    );


    // ==========================================
    // FIND REVIEW FOR PAPER + REVIEWER
    // Prevent duplicate review submission
    // ==========================================

    Optional<Review> findByPaper_IdAndReviewer_Id(
            Long paperId,
            Long reviewerId
    );


    // ==========================================
    // NORMAL JPA DELETE
    //
    // Deletes from the table mapped
    // by Review.java
    // ==========================================

    void deleteByPaper_Id(
            Long paperId
    );


    // ==========================================
    // DELETE FROM "reviews" TABLE
    //
    // Your database currently contains:
    //
    // reviews -> paper_id
    // ==========================================

    @Modifying
    @Query(
            value = """
                    DELETE FROM reviews
                    WHERE paper_id = :paperId
                    """,
            nativeQuery = true
    )
    int deleteFromReviewsTable(

            @Param("paperId")
            Long paperId
    );


    // ==========================================
    // DELETE FROM "review" TABLE
    //
    // Your database also contains:
    //
    // review -> paper_id
    // ==========================================

    @Modifying
    @Query(
            value = """
                    DELETE FROM review
                    WHERE paper_id = :paperId
                    """,
            nativeQuery = true
    )
    int deleteFromReviewTable(

            @Param("paperId")
            Long paperId
    );
}