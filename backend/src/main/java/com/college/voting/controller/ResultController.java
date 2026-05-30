package com.college.voting.controller;

import com.college.voting.dto.ElectionResultResponse;
import com.college.voting.service.ResultService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/results")
public class ResultController {

    private final ResultService resultService;

    public ResultController(ResultService resultService) {
        this.resultService = resultService;
    }

    /**
     * Retrieves results for a given election.
     * Supports both dynamic live aggregation and final static winners.
     */
    @GetMapping("/{electionId}")
    public ResponseEntity<?> getElectionResults(@PathVariable Long electionId) {
        try {
            ElectionResultResponse results = resultService.getElectionResults(electionId);
            return ResponseEntity.ok(results);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new AuthController.ErrorResponse(ex.getMessage()));
        }
    }
}
