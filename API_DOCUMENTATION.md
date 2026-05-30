# API Documentation: Collegiate Online Voting System

All endpoints are hosted on our Spring Boot backend at `http://localhost:8080`.
Protected endpoints require a standard JWT Bearer Token passed via HTTP Header: `Authorization: Bearer <your_jwt_token>`.

---

## 1. Authentication Module (`/api/auth`)

### 1.1 Student/Admin Registration
*   **Endpoint**: `POST /api/auth/register`
*   **Access**: Public (Permit All)
*   **Request Body**:
    ```json
    {
      "fullName": "Alice Johnson",
      "email": "alice@college.edu",
      "password": "password",
      "studentId": "STU001", 
      "role": "STUDENT"
    }
    ```
    *(Note: `studentId` is required for `STUDENT` accounts, and is ignored or omitted for `ADMIN` accounts.)*
*   **Response (201 Created)**:
    ```json
    {
      "id": 2,
      "studentId": "STU001",
      "fullName": "Alice Johnson",
      "email": "alice@college.edu",
      "role": "STUDENT",
      "status": "PENDING",
      "createdAt": "2026-05-26T17:40:00"
    }
    ```

### 1.2 User Login & Verification
*   **Endpoint**: `POST /api/auth/login`
*   **Access**: Public (Permit All)
*   **Request Body**:
    ```json
    {
      "email": "alice@college.edu",
      "password": "password"
    }
    ```
*   **Response (200 OK)**:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "tokenType": "Bearer",
      "id": 2,
      "studentId": "STU001",
      "fullName": "Alice Johnson",
      "email": "alice@college.edu",
      "role": "STUDENT",
      "status": "APPROVED"
    }
    ```

### 1.3 Recover User Profile
*   **Endpoint**: `GET /api/auth/me`
*   **Access**: Authenticated (`Authorization` Header required)
*   **Response (200 OK)**:
    ```json
    {
      "token": null,
      "tokenType": "Bearer",
      "id": 2,
      "studentId": "STU001",
      "fullName": "Alice Johnson",
      "email": "alice@college.edu",
      "role": "STUDENT",
      "status": "APPROVED"
    }
    ```

---

## 2. Administrator Module (`/api/admin`)

*All endpoints in this section enforce `ROLE_ADMIN` access restrictions.*

### 2.1 Fetch Statistics
*   **Endpoint**: `GET /api/admin/stats`
*   **Response (200 OK)**:
    ```json
    {
      "totalStudents": 5,
      "pendingStudents": 1,
      "totalElections": 3,
      "activeElections": 1,
      "totalVotesCast": 2
    }
    ```

### 2.2 List Pending Students
*   **Endpoint**: `GET /api/admin/voters/pending`
*   **Response (200 OK)**:
    ```json
    [
      {
        "id": 4,
        "studentId": "STU003",
        "fullName": "Charlie Brown",
        "email": "charlie@college.edu",
        "role": "STUDENT",
        "status": "PENDING"
      }
    ]
    ```

### 2.3 Approve Student Voter
*   **Endpoint**: `PUT /api/admin/voters/{id}/approve`
*   **Response (200 OK)**:
    ```json
    {
      "id": 4,
      "status": "APPROVED"
    }
    ```

### 2.4 Schedule Election
*   **Endpoint**: `POST /api/admin/elections`
*   **Request Body**:
    ```json
    {
      "title": "Science Representative Council",
      "description": "Choose your faculty representative.",
      "startTime": "2026-05-28T09:00:00",
      "endTime": "2026-05-30T17:00:00"
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "id": 4,
      "title": "Science Representative Council",
      "status": "UPCOMING",
      "startTime": "2026-05-28T09:00:00",
      "endTime": "2026-05-30T17:00:00"
    }
    ```

### 2.5 Force-Start Election
*   **Endpoint**: `PUT /api/admin/elections/{id}/start`
*   **Response (200 OK)**:
    ```json
    {
      "id": 4,
      "title": "Science Representative Council",
      "status": "ACTIVE"
    }
    ```

### 2.6 Force-End Election & Declared Results
*   **Endpoint**: `PUT /api/admin/elections/{id}/end`
*   **Response (200 OK)**:
    ```json
    {
      "id": 4,
      "title": "Science Representative Council",
      "status": "COMPLETED"
    }
    ```

### 2.7 Add Candidate
*   **Endpoint**: `POST /api/admin/elections/{id}/candidates`
*   **Request Body**:
    ```json
    {
      "name": "Sarah Jenkins",
      "manifesto": "Innovation for all students.",
      "partyAffiliation": "Innovation Club"
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "id": 1,
      "name": "Sarah Jenkins",
      "partyAffiliation": "Innovation Club",
      "manifesto": "Innovation for all students."
    }
    ```

---

## 3. Voter Module (`/api/voter`)

*All endpoints in this section enforce `ROLE_STUDENT` access restrictions. In addition, voting requires an account status of `APPROVED`.*

### 3.1 Fetch Elections Feed
*   **Endpoint**: `GET /api/voter/elections`
*   **Response (200 OK)**:
    ```json
    [
      {
        "id": 1,
        "title": "Student Council President 2026",
        "description": "Election for the main Representative President.",
        "startTime": "2026-05-25T17:39:13",
        "endTime": "2026-05-29T17:39:13",
        "status": "ACTIVE",
        "hasVoted": false,
        "candidates": [
          {
            "id": 1,
            "electionId": 1,
            "name": "Sarah Jenkins",
            "manifesto": "I stand for transparent governance...",
            "partyAffiliation": "Innovation Club"
          }
        ]
      }
    ]
    ```

### 3.2 Cast a Ballot
*   **Endpoint**: `POST /api/voter/votes`
*   **Request Body**:
    ```json
    {
      "electionId": 1,
      "candidateId": 1
    }
    ```
*   **Response (201 Created)**:
    ```json
    {
      "id": 10,
      "castedAt": "2026-05-26T17:42:00"
    }
    ```

### 3.3 My Participation History
*   **Endpoint**: `GET /api/voter/history`
*   **Response (200 OK)**:
    ```json
    [
      {
        "id": 10,
        "election": {
          "id": 1,
          "title": "Student Council President 2026"
        },
        "castedAt": "2026-05-26T17:42:00"
      }
    ]
    ```

---

## 4. General Results Module (`/api/results`)

*Endpoints require a valid active authenticated session (either `STUDENT` or `ADMIN` roles).*

### 4.1 Retrieve Election Results
*   **Endpoint**: `GET /api/results/{electionId}`
*   **Response (200 OK)**:
    ```json
    {
      "electionId": 1,
      "electionTitle": "Student Council President 2026",
      "electionStatus": "ACTIVE",
      "totalVotes": 150,
      "isDeclared": false,
      "winnerName": "Sarah Jenkins",
      "winnerParty": "Innovation Club",
      "candidateResults": [
        {
          "id": 1,
          "name": "Sarah Jenkins",
          "partyAffiliation": "Innovation Club",
          "votesCount": 90
        },
        {
          "id": 2,
          "name": "Michael Chang",
          "partyAffiliation": "Sports Alliance",
          "votesCount": 60
        }
      ]
    }
    ```
