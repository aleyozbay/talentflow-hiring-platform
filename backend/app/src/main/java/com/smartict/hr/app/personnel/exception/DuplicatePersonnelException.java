package com.smartict.hr.app.personnel.exception;

public class DuplicatePersonnelException extends RuntimeException {
    public DuplicatePersonnelException(String message) {
        super(message);
    }

    public DuplicatePersonnelException(String message, Throwable cause) {
        super(message, cause);
    }
}

