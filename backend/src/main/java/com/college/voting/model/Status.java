package com.college.voting.model;

/**
 * Defines the registration approval status of a Student voter.
 * Admin approval is required for a student to participate in active elections.
 */
public enum Status {
    PENDING,
    APPROVED,
    REJECTED
}
