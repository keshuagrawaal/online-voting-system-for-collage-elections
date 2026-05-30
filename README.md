# CampusVote - Online Voting System for College Elections

CampusVote is a full-stack college election platform with a Spring Boot REST API, JWT authentication, role-based access, MySQL production configuration, an H2 development profile, and a modern React/Vite frontend.

## Tech Stack

- Backend: Java 17, Spring Boot 3.2.5, Spring Security, Spring Data JPA, JWT
- Database: MySQL 8 for normal use, H2 in-memory for quick local testing
- Frontend: React 19, Vite, React Router, Axios

## Sample Accounts

All seeded accounts use the password `password`.

| Email | Role | Status |
| --- | --- | --- |
| `admin@college.edu` | Admin | Approved |
| `alice@college.edu` | Student | Approved |
| `bob@college.edu` | Student | Approved |
| `charlie@college.edu` | Student | Pending |
| `david@college.edu` | Student | Rejected |

## Quick Start With H2 Dev Database

This mode runs without MySQL and loads demo users, elections, candidates, votes, and results automatically.

```powershell
cd backend
mvn spring-boot:run "-Dspring-boot.run.profiles=dev"
```

Or run the packaged JAR:

```powershell
cd backend
mvn package
java -jar target/voting-0.0.1-SNAPSHOT.jar --spring.profiles.active=dev
```

Then start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## MySQL Setup

1. Create a MySQL database named `college_voting_db`.
2. Update `backend/src/main/resources/application.properties` with your MySQL username and password.
3. Run:

```sql
SOURCE backend/src/main/resources/db/schema.sql;
SOURCE backend/src/main/resources/db/data.sql;
```

4. Start the backend without the dev profile:

```powershell
cd backend
mvn spring-boot:run
```

## Features

- Admin login and dashboard metrics
- Student registration approval/rejection
- Create, edit, start, end, and delete elections
- Add candidates with photo URLs and delete candidates
- Student login, election browsing, voting, and voting history
- Duplicate vote prevention at service and database levels
- Automatic result generation when elections close
- Winner display and vote distribution chart
- Responsive modern college-election UI

## Verification Notes

The project was verified with:

- `mvn test` - backend compiles successfully
- `mvn package -DskipTests` - backend JAR packages successfully
- `npm run build` via local Vite binary - frontend production build succeeds
- Live API flow with H2 dev profile:
  - admin login
  - create election
  - edit election
  - add candidates
  - delete candidate
  - start election
  - student login
  - cast vote
  - duplicate vote blocked
  - voting history returned
  - end election
  - result winner generated
  - delete completed election
- Browser smoke test at `http://localhost:5173/admin` with no console errors.

## Important Notes

- Use `http://localhost:5173` or `http://127.0.0.1:5173`; both are allowed by backend CORS.
- Candidate image upload is implemented as a photo URL field. File upload storage is not included.
- There are no automated unit tests in the original project; the current verification is compile/build/API/browser smoke testing.
