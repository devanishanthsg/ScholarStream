package com.example.demo.exception;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

@RestControllerAdvice
public class GlobalExceptionHandler {


    // ==========================================
    // PAPER NOT FOUND
    // HTTP 404
    // ==========================================

    @ExceptionHandler(PaperNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handlePaperNotFound(
            PaperNotFoundException exception
    ) {

        return buildResponse(
                HttpStatus.NOT_FOUND,
                exception.getMessage()
        );
    }


    // ==========================================
    // CONFLICT
    // HTTP 409
    // ==========================================

    @ExceptionHandler(PaperConflictException.class)
    public ResponseEntity<Map<String, Object>> handlePaperConflict(
            PaperConflictException exception
    ) {

        return buildResponse(
                HttpStatus.CONFLICT,
                exception.getMessage()
        );
    }


    // ==========================================
    // INVALID ARGUMENT
    // HTTP 400
    // ==========================================

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(
            IllegalArgumentException exception
    ) {

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                exception.getMessage()
        );
    }


    // ==========================================
    // DTO VALIDATION
    // HTTP 400
    // ==========================================

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException exception
    ) {

        Map<String, String> validationErrors =
                new LinkedHashMap<>();


        for (FieldError fieldError :
                exception
                        .getBindingResult()
                        .getFieldErrors()) {

            validationErrors.put(
                    fieldError.getField(),
                    fieldError.getDefaultMessage()
            );
        }


        Map<String, Object> response =
                createResponseBody(
                        HttpStatus.BAD_REQUEST,
                        "Validation failed."
                );


        response.put(
                "errors",
                validationErrors
        );


        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(response);
    }


    // ==========================================
    // INVALID REQUEST PARAMETER
    //
    // Example:
    //
    // ?status=SOMETHING_INVALID
    //
    // HTTP 400
    // ==========================================

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(
            MethodArgumentTypeMismatchException exception
    ) {

        String message =
                "Invalid value for parameter: "
                        + exception.getName();


        return buildResponse(
                HttpStatus.BAD_REQUEST,
                message
        );
    }


    // ==========================================
    // FILE TOO LARGE
    // HTTP 413
    // ==========================================

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleFileTooLarge(
            MaxUploadSizeExceededException exception
    ) {

        return buildResponse(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "Uploaded file is too large. Maximum PDF size is 25 MB."
        );
    }


    // ==========================================
    // UNAUTHENTICATED
    // HTTP 401
    // ==========================================

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Map<String, Object>> handleAuthentication(
            AuthenticationException exception
    ) {

        return buildResponse(
                HttpStatus.UNAUTHORIZED,
                "Authentication is required."
        );
    }


    // ==========================================
    // ACCESS DENIED
    //
    // Example:
    //
    // USER trying ADMIN endpoint
    //
    // HTTP 403
    // ==========================================

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(
            AccessDeniedException exception
    ) {

        return buildResponse(
                HttpStatus.FORBIDDEN,
                "You do not have permission to perform this action."
        );
    }


    // ==========================================
    // FALLBACK
    // HTTP 500
    // ==========================================

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(
            Exception exception
    ) {

        /*
         * Do not return exception.getMessage()
         * here.
         *
         * Database errors, file paths or other
         * internal details should not be exposed
         * to the React frontend.
         */

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Something went wrong."
        );
    }


    // ==========================================
    // BUILD RESPONSE ENTITY
    // ==========================================

    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status,
            String message
    ) {

        return ResponseEntity
                .status(status)
                .body(
                        createResponseBody(
                                status,
                                message
                        )
                );
    }


    // ==========================================
    // COMMON JSON FORMAT
    //
    // {
    //   "status": 404,
    //   "error": "Not Found",
    //   "message": "..."
    // }
    // ==========================================

    private Map<String, Object> createResponseBody(
            HttpStatus status,
            String message
    ) {

        Map<String, Object> response =
                new LinkedHashMap<>();


        response.put(
                "status",
                status.value()
        );


        response.put(
                "error",
                status.getReasonPhrase()
        );


        response.put(
                "message",
                message
        );


        return response;
    }
}