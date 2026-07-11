package com.smartict.hr.app.candidate.exception;

public class DuplicateCandidateException extends RuntimeException {
    public DuplicateCandidateException(String message) {
        super(message);
    }

    public DuplicateCandidateException(String message, Throwable cause) {
        super(message, cause);
    }
}
