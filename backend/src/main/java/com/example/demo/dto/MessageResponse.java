package com.example.demo.dto;

public class MessageResponse {

    // ==========================================
    // MESSAGE
    // ==========================================

    private String message;


    // ==========================================
    // DEFAULT CONSTRUCTOR
    // ==========================================

    public MessageResponse() {
    }


    // ==========================================
    // CONSTRUCTOR
    // ==========================================

    public MessageResponse(
            String message
    ) {

        this.message = message;
    }


    // ==========================================
    // GETTER / SETTER
    // ==========================================

    public String getMessage() {
        return message;
    }

    public void setMessage(
            String message
    ) {
        this.message = message;
    }
}