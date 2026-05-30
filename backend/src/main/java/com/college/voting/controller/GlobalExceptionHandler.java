package com.college.voting.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * Intercepts JSR request body validation failures (@Valid annotated inputs).
     * Compiles detailed error reports mapping fields to their specific validation messages.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        return new ResponseEntity<>(errors, HttpStatus.BAD_REQUEST);
    }

    /**
     * Intercepts general illegal arguments (such as invalid IDs or user states).
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<AuthController.ErrorResponse> handleIllegalArgumentException(IllegalArgumentException ex) {
        return new ResponseEntity<>(new AuthController.ErrorResponse(ex.getMessage()), HttpStatus.BAD_REQUEST);
    }

    /**
     * Intercepts illegal operations (such as double voting or modifying finalised elections).
     */
    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<AuthController.ErrorResponse> handleIllegalStateException(IllegalStateException ex) {
        return new ResponseEntity<>(new AuthController.ErrorResponse(ex.getMessage()), HttpStatus.BAD_REQUEST);
    }

    /**
     * Fallback for general server exceptions.
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<AuthController.ErrorResponse> handleGeneralException(Exception ex) {
        return new ResponseEntity<>(new AuthController.ErrorResponse("An unexpected server error occurred: " + ex.getMessage()), 
                HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
