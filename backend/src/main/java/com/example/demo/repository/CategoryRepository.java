package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.model.Category;

@Repository
public interface CategoryRepository
        extends JpaRepository<Category, Long> {

    // ==========================================
    // FIND CATEGORY BY NAME
    // ==========================================

    Optional<Category> findByName(
            String name
    );


    // ==========================================
    // CHECK DUPLICATE CATEGORY
    // ==========================================

    boolean existsByName(
            String name
    );
}