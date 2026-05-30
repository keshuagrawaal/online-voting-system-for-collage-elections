-- Active: 1716723000000@@127.0.0.1@3306@college_voting_db
-- ==========================================
-- Online Voting System for College Elections
-- Seed Data / Sample Test Data
-- ==========================================

USE college_voting_db;

-- ------------------------------------------
-- 1. Insert Users (Password is BCrypt hash for "password")
-- BCrypt: $2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2
-- ------------------------------------------
INSERT INTO users (student_id, full_name, email, password, role, status) VALUES
-- Administrators
(NULL, 'System Administrator', 'admin@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'ADMIN', 'APPROVED'),

-- Approved Student Voters
('STU001', 'Alice Johnson', 'alice@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'APPROVED'),
('STU002', 'Bob Smith', 'bob@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'APPROVED'),

-- Pending Student Voter
('STU003', 'Charlie Brown', 'charlie@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'PENDING'),

-- Rejected Student Voter
('STU004', 'David Miller', 'david@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'REJECTED');


-- ------------------------------------------
-- 2. Insert Elections
-- ------------------------------------------
INSERT INTO elections (id, title, description, start_time, end_time, status) VALUES
-- 1. Active Election
(1, 'Student Council President 2026', 'Election for the main Student Representative Council President. Cast your vote to shape the future of student activities, campus life, and academic advocacy.', DATE_SUB(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 3 DAY), 'ACTIVE'),

-- 2. Upcoming Election
(2, 'ACM Student Chapter Chairperson', 'Choose the next leader for our college Association for Computing Machinery chapter. Key focus: hackathons, tech talks, and open-source contributions.', DATE_ADD(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY), 'UPCOMING'),

-- 3. Completed Election
(3, 'Department Representative (Computer Science)', 'Election for the Computer Science department student liaison. Responsible for conveying feedback between CS students and college management.', DATE_SUB(NOW(), INTERVAL 5 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY), 'COMPLETED');


-- ------------------------------------------
-- 3. Insert Candidates
-- ------------------------------------------
INSERT INTO candidates (id, election_id, name, manifesto, party_affiliation, photo_url) VALUES
-- Active Election (Student Council President 2026)
(1, 1, 'Sarah Jenkins', 'I stand for transparent governance, digital event bookings, and an increase in green campus spaces. Let us collaborate and build a progressive community together!', 'Innovation Club', '/assets/candidates/sarah.jpg'),
(2, 1, 'Michael Chang', 'My focus lies in expanding college athletic facilities, introducing extended study hours for labs, and promoting mental health and wellness workshops.', 'Sports & Wellness Alliance', '/assets/candidates/michael.jpg'),

-- Upcoming Election (ACM Student Chapter Chairperson)
(3, 2, 'Emily Watson', 'My manifesto highlights launching a centralized college tech blog, conducting weekly mock interview sessions, and organizing our annual regional hackathon.', 'Tech Innovators', '/assets/candidates/emily.jpg'),
(4, 2, 'James Carter', 'I aim to build bridges with tech recruiters for early placement drives, establish cross-department hobby projects, and secure budgets for custom cloud environments.', 'Future Coders', '/assets/candidates/james.jpg'),

-- Completed Election (Department Representative (Computer Science))
(5, 3, 'John Doe', 'Pledging to advocate for modern software licenses in laboratories and more student-led workshops on cutting edge artificial intelligence.', 'Byte Force', '/assets/candidates/john.jpg'),
(6, 3, 'Jane Smith', 'Advocating for extended lab access during examinations, peer-to-peer student tutoring hubs, and regular collaborative hackdays.', 'Logic Leaders', '/assets/candidates/jane.jpg');


-- ------------------------------------------
-- 4. Seed Historical Votes (For the Completed Election)
-- ------------------------------------------
INSERT INTO votes (election_id, student_id, candidate_id, casted_at) VALUES
(3, 2, 6, DATE_SUB(NOW(), INTERVAL 3 DAY)), -- Bob voted for Jane Smith
(3, 3, 6, DATE_SUB(NOW(), INTERVAL 4 DAY)); -- Charlie voted for Jane Smith (before status became pending/was approved previously)


-- ------------------------------------------
-- 5. Seed Final Declared Results (For the Completed Election)
-- ------------------------------------------
INSERT INTO results (election_id, winner_candidate_id, total_votes, declared_at) VALUES
(3, 6, 2, DATE_SUB(NOW(), INTERVAL 2 DAY)); -- Jane Smith won with 2 votes
