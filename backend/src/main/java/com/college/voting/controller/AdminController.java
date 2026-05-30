package com.college.voting.controller;

import com.college.voting.dto.AdminStatsResponse;
import com.college.voting.model.*;
import com.college.voting.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AuthService authService;
    private final ElectionService electionService;
    private final CandidateService candidateService;
    private final ResultService resultService;

    public AdminController(AuthService authService,
                           ElectionService electionService,
                           CandidateService candidateService,
                           ResultService resultService) {
        this.authService = authService;
        this.electionService = electionService;
        this.candidateService = candidateService;
        this.resultService = resultService;
    }

    /**
     * Retrieves overall administrative stats.
     */
    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getAdminDashboardStats() {
        return ResponseEntity.ok(resultService.getAdminStats());
    }

    @GetMapping("/elections")
    public ResponseEntity<List<com.college.voting.dto.ElectionDto>> getAllElectionsForAdmin() {
        return ResponseEntity.ok(electionService.getAllElections(null));
    }

    /**
     * Lists students by their approval status.
     */
    @GetMapping("/voters/pending")
    public ResponseEntity<List<User>> getPendingStudents() {
        return ResponseEntity.ok(authService.getStudentsByStatus(Status.PENDING));
    }

    @GetMapping("/voters/approved")
    public ResponseEntity<List<User>> getApprovedStudents() {
        return ResponseEntity.ok(authService.getStudentsByStatus(Status.APPROVED));
    }

    @GetMapping("/voters/rejected")
    public ResponseEntity<List<User>> getRejectedStudents() {
        return ResponseEntity.ok(authService.getStudentsByStatus(Status.REJECTED));
    }

    /**
     * Approves a student voter's registration.
     */
    @PutMapping("/voters/{id}/approve")
    public ResponseEntity<?> approveStudentVoter(@PathVariable Long id) {
        try {
            User approved = authService.updateStudentStatus(id, Status.APPROVED);
            return ResponseEntity.ok(approved);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Rejects a student voter's registration.
     */
    @PutMapping("/voters/{id}/reject")
    public ResponseEntity<?> rejectStudentVoter(@PathVariable Long id) {
        try {
            User rejected = authService.updateStudentStatus(id, Status.REJECTED);
            return ResponseEntity.ok(rejected);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Creates a new election.
     */
    @PostMapping("/elections")
    public ResponseEntity<?> createElection(@Valid @RequestBody Election election) {
        try {
            Election created = electionService.createElection(election);
            return new ResponseEntity<>(created, HttpStatus.CREATED);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    @PutMapping("/elections/{id}")
    public ResponseEntity<?> updateElection(@PathVariable Long id, @Valid @RequestBody Election election) {
        try {
            Election updated = electionService.updateElection(id, election);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Starts an election early manually.
     */
    @PutMapping("/elections/{id}/start")
    public ResponseEntity<?> startElectionManually(@PathVariable Long id) {
        try {
            Election started = electionService.startElectionManually(id);
            return ResponseEntity.ok(started);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Ends an election early manually and processes its results.
     */
    @PutMapping("/elections/{id}/end")
    public ResponseEntity<?> endElectionManually(@PathVariable Long id) {
        try {
            Election ended = electionService.endElectionManually(id);
            return ResponseEntity.ok(ended);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Deletes an election.
     */
    @DeleteMapping("/elections/{id}")
    public ResponseEntity<?> deleteElection(@PathVariable Long id) {
        try {
            electionService.deleteElection(id);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Appends a new candidate to an election.
     */
    @PostMapping("/elections/{id}/candidates")
    public ResponseEntity<?> addCandidateToElection(@PathVariable Long id, @Valid @RequestBody Candidate candidate) {
        try {
            Candidate added = candidateService.addCandidate(id, candidate);
            return new ResponseEntity<>(added, HttpStatus.CREATED);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Deletes a candidate.
     */
    @DeleteMapping("/candidates/{id}")
    public ResponseEntity<?> deleteCandidate(@PathVariable Long id) {
        try {
            candidateService.deleteCandidate(id);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }
}
