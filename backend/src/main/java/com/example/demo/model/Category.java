package com.example.demo.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "categories")
public class Category {

    // ==========================================
    // ID
    // ==========================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // ==========================================
    // NAME
    // ==========================================

    @NotBlank(message = "Category name is required")
    @Column(
            nullable = false,
            unique = true,
            length = 100
    )
    private String name;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public Category() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public Category(String name) {
        this.name = name;
    }


    // ==========================================
    // GETTERS / SETTERS
    // ==========================================

    public Long getId() {
        return id;
    }

    public void setId(
            Long id
    ) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(
            String name
    ) {
        this.name = name;
    }
}