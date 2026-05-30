package com.college.voting.service;

import com.college.voting.dto.AdminStatsResponse;
import com.college.voting.dto.CandidateDto;
import com.college.voting.dto.ElectionResultResponse;
import com.college.voting.model.*;
import com.college.voting.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ResultService {

    private final ResultRepository resultRepository;
    private final ElectionRepository electionRepository;
    private final CandidateRepository candidateRepository;
    private final VoteRepository voteRepository;
    private final UserRepository userRepository;

    public ResultService(ResultRepository resultRepository,
                         ElectionRepository electionRepository,
                         CandidateRepository candidateRepository,
                         VoteRepository voteRepository,
                         UserRepository userRepository) {
        this.resultRepository = resultRepository;
        this.electionRepository = electionRepository;
        this.candidateRepository = candidateRepository;
        this.voteRepository = voteRepository;
        this.userRepository = userRepository;
    }

    /**
     * Extracts results for an election, supporting both live dynamic counts and static declared records.
     */
    @Transactional(readOnly = true)
    public ElectionResultResponse getElectionResults(Long electionId) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new IllegalArgumentException("Election not found."));

        List<Candidate> candidates = candidateRepository.findByElectionId(electionId);
        List<CandidateDto> candidateResultsList = new ArrayList<>();
        long totalVotes = voteRepository.countByElection_Id(electionId);

        // Fetch vote count per candidate
        for (Candidate c : candidates) {
            long votes = voteRepository.countByCandidate_Id(c.getId());
            candidateResultsList.add(new CandidateDto(
                    c.getId(),
                    electionId,
                    c.getName(),
                    c.getManifesto(),
                    c.getPartyAffiliation(),
                    c.getPhotoUrl(),
                    votes
            ));
        }

        // If election is completed, seek finalized declared results
        Optional<Result> declaredResultOpt = resultRepository.findByElectionId(electionId);
        if (election.getStatus() == ElectionStatus.COMPLETED && declaredResultOpt.isPresent()) {
            Result declaredResult = declaredResultOpt.get();
            Candidate winner = declaredResult.getWinnerCandidate();
            return new ElectionResultResponse(
                    electionId,
                    election.getTitle(),
                    election.getStatus().name(),
                    (long) declaredResult.getTotalVotes(),
                    candidateResultsList,
                    winner != null ? winner.getName() : "Draw/No Winner",
                    winner != null ? winner.getPartyAffiliation() : "N/A",
                    true
            );
        }

        // For active/live elections, resolve winner dynamically
        Candidate currentWinner = null;
        long maxVotes = -1;
        boolean isTie = false;

        for (Candidate c : candidates) {
            long votes = voteRepository.countByCandidate_Id(c.getId());
            if (votes > maxVotes) {
                maxVotes = votes;
                currentWinner = c;
                isTie = false;
            } else if (votes == maxVotes && votes > 0) {
                isTie = true;
            }
        }

        String winnerName = "No Votes Cast";
        String winnerParty = "N/A";

        if (totalVotes > 0) {
            if (isTie) {
                winnerName = "Tie / Draw";
            } else if (currentWinner != null) {
                winnerName = currentWinner.getName();
                winnerParty = currentWinner.getPartyAffiliation();
            }
        }

        return new ElectionResultResponse(
                electionId,
                election.getTitle(),
                election.getStatus().name(),
                totalVotes,
                candidateResultsList,
                winnerName,
                winnerParty,
                false
        );
    }

    /**
     * Aggregates site metrics for the admin console.
     */
    @Transactional(readOnly = true)
    public AdminStatsResponse getAdminStats() {
        long totalStudents = userRepository.findAll().stream().filter(u -> u.getRole() == Role.STUDENT).count();
        long pendingStudents = userRepository.findAll().stream().filter(u -> u.getRole() == Role.STUDENT && u.getStatus() == Status.PENDING).count();
        long totalElections = electionRepository.count();
        long activeElections = electionRepository.findByStatus(ElectionStatus.ACTIVE).size();
        long totalVotes = voteRepository.count();

        return new AdminStatsResponse(totalStudents, pendingStudents, totalElections, activeElections, totalVotes);
    }
}
