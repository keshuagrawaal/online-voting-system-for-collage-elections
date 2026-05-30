INSERT INTO users (id, student_id, full_name, email, password, role, status, created_at) VALUES
(1, NULL, 'System Administrator', 'admin@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'ADMIN', 'APPROVED', CURRENT_TIMESTAMP),
(2, 'STU001', 'Alice Johnson', 'alice@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'APPROVED', CURRENT_TIMESTAMP),
(3, 'STU002', 'Bob Smith', 'bob@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'APPROVED', CURRENT_TIMESTAMP),
(4, 'STU003', 'Charlie Brown', 'charlie@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'PENDING', CURRENT_TIMESTAMP),
(5, 'STU004', 'David Miller', 'david@college.edu', '$2a$10$Bupo9Xuax3p4Gli1kgonDuwTP1A/sG29wutLFEgBMHvOdjWE60aj2', 'STUDENT', 'REJECTED', CURRENT_TIMESTAMP);

INSERT INTO elections (id, title, description, start_time, end_time, status, created_at) VALUES
(1, 'Student Council President 2026', 'Choose the next student council president for campus life, events, representation, and student services.', DATEADD('DAY', -1, CURRENT_TIMESTAMP), DATEADD('DAY', 3, CURRENT_TIMESTAMP), 'ACTIVE', CURRENT_TIMESTAMP),
(2, 'ACM Student Chapter Chairperson', 'Vote for the chapter lead who will shape hackathons, workshops, tech talks, and open-source programs.', DATEADD('DAY', 2, CURRENT_TIMESTAMP), DATEADD('DAY', 5, CURRENT_TIMESTAMP), 'UPCOMING', CURRENT_TIMESTAMP),
(3, 'Department Representative - Computer Science', 'Closed election for the Computer Science department representative and student liaison.', DATEADD('DAY', -5, CURRENT_TIMESTAMP), DATEADD('DAY', -2, CURRENT_TIMESTAMP), 'COMPLETED', CURRENT_TIMESTAMP);

INSERT INTO candidates (id, election_id, name, manifesto, party_affiliation, photo_url) VALUES
(1, 1, 'Sarah Jenkins', 'Transparent governance, easier event booking, greener campus spaces, and stronger club funding.', 'Innovation Club', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=500&q=80'),
(2, 1, 'Michael Chang', 'Better sports access, longer lab hours, and practical wellness programs for every student.', 'Sports & Wellness Alliance', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80'),
(3, 2, 'Emily Watson', 'A college tech blog, weekly interview practice, and a bigger regional hackathon.', 'Tech Innovators', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=500&q=80'),
(4, 2, 'James Carter', 'Recruiter connects, cross-department projects, and cloud credits for student builders.', 'Future Coders', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80'),
(5, 3, 'John Doe', 'Modern lab software and more student-led workshops on emerging technologies.', 'Byte Force', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80'),
(6, 3, 'Jane Smith', 'Extended lab access, peer tutoring, and regular collaborative hackdays.', 'Logic Leaders', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80');

INSERT INTO votes (id, election_id, student_id, candidate_id, casted_at) VALUES
(1, 3, 3, 6, DATEADD('DAY', -3, CURRENT_TIMESTAMP)),
(2, 3, 4, 6, DATEADD('DAY', -4, CURRENT_TIMESTAMP));

INSERT INTO results (id, election_id, winner_candidate_id, total_votes, declared_at) VALUES
(1, 3, 6, 2, DATEADD('DAY', -2, CURRENT_TIMESTAMP));

ALTER TABLE users ALTER COLUMN id RESTART WITH 20;
ALTER TABLE elections ALTER COLUMN id RESTART WITH 20;
ALTER TABLE candidates ALTER COLUMN id RESTART WITH 20;
ALTER TABLE votes ALTER COLUMN id RESTART WITH 20;
ALTER TABLE results ALTER COLUMN id RESTART WITH 20;
