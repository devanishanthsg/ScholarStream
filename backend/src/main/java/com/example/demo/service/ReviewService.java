package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.model.Review;
import com.example.demo.repository.ReviewRepository;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public ReviewService(
            ReviewRepository reviewRepository
    ) {

        this.reviewRepository = reviewRepository;
    }


    // ==========================================
    // GET ALL REVIEWS
    // ==========================================

    public List<Review> getAllReviews() {

        return reviewRepository.findAll();
    }


    // ==========================================
    // GET REVIEWS FOR ONE PAPER
    // ==========================================

    public List<Review> getReviewsByPaper(
            Long paperId
    ) {

        return reviewRepository.findByPaper_Id(
                paperId
        );
    }


    // ==========================================
    // GET REVIEWS BY REVIEWER
    // ==========================================

    public List<Review> getReviewsByReviewer(
            Long reviewerId
    ) {

        return reviewRepository.findByReviewer_Id(
                reviewerId
        );
    }


    // ==========================================
    // FIND EXISTING REVIEW
    //
    // Used to prevent the same reviewer
    // reviewing the same paper repeatedly.
    // ==========================================

    public Optional<Review> findReview(
            Long paperId,
            Long reviewerId
    ) {

        return reviewRepository
                .findByPaper_IdAndReviewer_Id(
                        paperId,
                        reviewerId
                );
    }


    // ==========================================
    // SAVE REVIEW
    // ==========================================

    @Transactional
    public Review saveReview(
            Review review
    ) {

        if (review == null) {

            throw new IllegalArgumentException(
                    "Review cannot be null."
            );
        }


        if (review.getPaper() == null) {

            throw new IllegalArgumentException(
                    "Paper is required for review."
            );
        }


        if (review.getReviewer() == null) {

            throw new IllegalArgumentException(
                    "Reviewer is required."
            );
        }


        if (review.getStatus() == null) {

            throw new IllegalArgumentException(
                    "Review status is required."
            );
        }


        validateRating(
                review.getRating()
        );


        return reviewRepository.save(
                review
        );
    }


    // ==========================================
    // DELETE REVIEW
    // ==========================================

    @Transactional
    public void deleteReview(
            Long id
    ) {

        if (!reviewRepository.existsById(id)) {

            throw new IllegalArgumentException(
                    "Review not found with id: " + id
            );
        }


        reviewRepository.deleteById(id);
    }


    // ==========================================
    // VALIDATE RATING
    //
    // Rating can be omitted.
    // If provided, it must be 1 - 5.
    // ==========================================

    private void validateRating(
            Integer rating
    ) {

        if (rating == null) {

            return;
        }


        if (rating < 1 || rating > 5) {

            throw new IllegalArgumentException(
                    "Rating must be between 1 and 5."
            );
        }
    }
}