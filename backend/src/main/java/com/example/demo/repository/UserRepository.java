package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.model.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // ==========================================
    // FIND USER BY USERNAME
    // Used during login / JWT authentication
    // ==========================================

    Optional<User> findByUsername(
            String username
    );


    // ==========================================
    // FIND USER BY EMAIL
    // ==========================================

    Optional<User> findByEmail(
            String email
    );


    // ==========================================
    // CHECK USERNAME DUPLICATE
    // Used during registration
    // ==========================================

    boolean existsByUsername(
            String username
    );


    // ==========================================
    // CHECK EMAIL DUPLICATE
    // Used during registration
    // ==========================================

    boolean existsByEmail(
            String email
    );
}