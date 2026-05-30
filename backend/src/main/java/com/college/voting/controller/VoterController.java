package com.college.voting.controller;

import com.college.voting.dto.ElectionDto;
import com.college.voting.dto.VoteRequest;
import com.college.voting.dto.VoteHistoryDto;
import com.college.voting.model.Vote;
import com.college.voting.security.UserPrincipal;
import com.college.voting.service.ElectionService;
import com.college.voting.service.VoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/voter")
public class VoterController {

    private final ElectionService electionService;
    private final VoteService voteService;

    public VoterController(ElectionService electionService, VoteService voteService) {
        this.electionService = electionService;
        this.voteService = voteService;
    }

    /**
     * Lists all elections.
     * Enforces customization: calculates "hasVoted" relative to the authenticated student.
     */
    @GetMapping("/elections")
    public ResponseEntity<List<ElectionDto>> getElectionsList(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        Long studentId = userPrincipal != null ? userPrincipal.getId() : null;
        List<ElectionDto> elections = electionService.getAllElections(studentId);
        return ResponseEntity.ok(elections);
    }

    /**
     * Casts a vote.
     * Prevents ID spoofing by drawing the voter's identity directly from the authenticated JWT session context.
     */
    @PostMapping("/votes")
    public ResponseEntity<?> castVote(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody VoteRequest request) {
        
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthController.ErrorResponse("Authentication required to vote."));
        }

        try {
            Vote vote = voteService.castVote(userPrincipal.getId(), request.getElectionId(), request.getCandidateId());
            return new ResponseEntity<>(vote, HttpStatus.CREATED);
        } catch (IllegalArgumentException | IllegalStateException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }

    /**
     * Returns the student's personal voting history.
     */
    @GetMapping("/history")
    public ResponseEntity<?> getVotingHistory(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthController.ErrorResponse("Authentication required to view history."));
        }

        List<VoteHistoryDto> votes = voteService.getStudentVotingHistory(userPrincipal.getId()).stream()
                .map(vote -> new VoteHistoryDto(
                        vote.getId(),
                        vote.getElection().getId(),
                        vote.getElection().getTitle(),
                        vote.getCandidate().getId(),
                        vote.getCandidate().getName(),
                        vote.getCastedAt()
                ))
                .toList();
        return ResponseEntity.ok(votes);
    }
}
