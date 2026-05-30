-- Active: 1716723000000@@127.0.0.1@3306@college_voting_db
-- ==========================================
-- Online Voting System for College Elections
-- MySQL Database Schema
-- ==========================================

CREATE DATABASE IF NOT EXISTS college_voting_db;
USE college_voting_db;

-- ------------------------------------------
-- 1. Drop Tables in Reverse Dependency Order
-- ------------------------------------------
DROP TABLE IF EXISTS results;
DROP TABLE IF EXISTS votes;
DROP TABLE IF EXISTS candidates;
DROP TABLE IF EXISTS elections;
DROP TABLE IF EXISTS users;

-- ------------------------------------------
-- 2. Users Table (Students & Admins)
-- ------------------------------------------
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE COMMENT 'Null for Administrator accounts',
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL COMMENT 'BCrypt Encrpyted Password',
    role VARCHAR(20) NOT NULL COMMENT 'STUDENT, ADMIN',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, APPROVED, REJECTED (Admin controls student approvals)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_role (role),
    INDEX idx_user_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------
-- 3. Elections Table
-- ------------------------------------------
CREATE TABLE elections (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'UPCOMING' COMMENT 'UPCOMING, ACTIVE, COMPLETED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_election_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------
-- 4. Candidates Table
-- ------------------------------------------
CREATE TABLE candidates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    election_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    manifesto TEXT,
    party_affiliation VARCHAR(100),
    photo_url VARCHAR(255) COMMENT 'Direct asset path or cloud storage URL',
    CONSTRAINT fk_candidate_election FOREIGN KEY (election_id) REFERENCES elections (id) ON DELETE CASCADE,
    INDEX idx_candidate_election (election_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------
-- 5. Votes Table
-- ------------------------------------------
CREATE TABLE votes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    election_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    casted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraints
    CONSTRAINT fk_vote_election FOREIGN KEY (election_id) REFERENCES elections (id) ON DELETE CASCADE,
    CONSTRAINT fk_vote_student FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_vote_candidate FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE,
    
    -- Enforce 'One Person, One Vote' Security Rule at the Database Layer
    UNIQUE KEY uq_student_election (student_id, election_id),
    
    INDEX idx_vote_election (election_id),
    INDEX idx_vote_candidate (candidate_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------
-- 6. Results Table
-- ------------------------------------------
CREATE TABLE results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    election_id BIGINT NOT NULL UNIQUE,
    winner_candidate_id BIGINT COMMENT 'Null in case of a tie',
    total_votes INT NOT NULL DEFAULT 0,
    declared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_result_election FOREIGN KEY (election_id) REFERENCES elections (id) ON DELETE CASCADE,
    CONSTRAINT fk_result_winner FOREIGN KEY (winner_candidate_id) REFERENCES candidates (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
