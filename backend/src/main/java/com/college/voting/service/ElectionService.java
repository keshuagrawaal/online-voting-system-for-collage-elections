package com.college.voting.service;

import com.college.voting.dto.CandidateDto;
import com.college.voting.dto.ElectionDto;
import com.college.voting.model.*;
import com.college.voting.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ElectionService {

    private final ElectionRepository electionRepository;
    private final CandidateRepository candidateRepository;
    private final VoteRepository voteRepository;
    private final ResultRepository resultRepository;

    public ElectionService(ElectionRepository electionRepository,
                           CandidateRepository candidateRepository,
                           VoteRepository voteRepository,
                           ResultRepository resultRepository) {
        this.electionRepository = electionRepository;
        this.candidateRepository = candidateRepository;
        this.voteRepository = voteRepository;
        this.resultRepository = resultRepository;
    }

    /**
     * Creates a new election. Defaults status to UPCOMING.
     */
    @Transactional
    public Election createElection(Election election) {
        if (election.getStartTime().isAfter(election.getEndTime())) {
            throw new IllegalArgumentException("Start time must be before end time.");
        }
        
        // Dynamic status check based on current time
        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(election.getEndTime())) {
            election.setStatus(ElectionStatus.COMPLETED);
        } else if (now.isAfter(election.getStartTime()) && now.isBefore(election.getEndTime())) {
            election.setStatus(ElectionStatus.ACTIVE);
        } else {
            election.setStatus(ElectionStatus.UPCOMING);
        }

        Election saved = electionRepository.save(election);
        
        // If completed at creation, calculate results immediately
        if (saved.getStatus() == ElectionStatus.COMPLETED) {
            calculateAndSaveResult(saved);
        }
        return saved;
    }

    /**
     * Returns all elections, auto-refreshing their statuses first.
     */
    @Transactional
    public List<ElectionDto> getAllElections(Long currentStudentId) {
        refreshElectionStatuses();
        List<Election> elections = electionRepository.findAll();
        List<ElectionDto> dtos = new ArrayList<>();

        for (Election election : elections) {
            List<CandidateDto> candidates = candidateRepository.findByElectionId(election.getId()).stream()
                    .map(c -> new CandidateDto(c.getId(), election.getId(), c.getName(), c.getManifesto(), c.getPartyAffiliation(), c.getPhotoUrl(), 0L))
                    .toList();

            boolean hasVoted = false;
            if (currentStudentId != null) {
                hasVoted = voteRepository.existsByStudent_IdAndElection_Id(currentStudentId, election.getId());
            }

            dtos.add(new ElectionDto(
                    election.getId(),
                    election.getTitle(),
                    election.getDescription(),
                    election.getStartTime(),
                    election.getEndTime(),
                    election.getStatus().name(),
                    candidates,
                    hasVoted
            ));
        }
        return dtos;
    }

    @Transactional(readOnly = true)
    public Election getElectionById(Long id) {
        return electionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Election not found with id: " + id));
    }

    @Transactional
    public Election updateElection(Long id, Election updates) {
        Election election = getElectionById(id);
        if (election.getStatus() == ElectionStatus.COMPLETED) {
            throw new IllegalStateException("Completed elections cannot be edited.");
        }
        if (updates.getStartTime().isAfter(updates.getEndTime())) {
            throw new IllegalArgumentException("Start time must be before end time.");
        }

        election.setTitle(updates.getTitle());
        election.setDescription(updates.getDescription());
        election.setStartTime(updates.getStartTime());
        election.setEndTime(updates.getEndTime());

        LocalDateTime now = LocalDateTime.now();
        if (now.isAfter(election.getEndTime())) {
            election.setStatus(ElectionStatus.COMPLETED);
        } else if (now.isAfter(election.getStartTime()) && now.isBefore(election.getEndTime())) {
            election.setStatus(ElectionStatus.ACTIVE);
        } else {
            election.setStatus(ElectionStatus.UPCOMING);
        }

        Election saved = electionRepository.save(election);
        if (saved.getStatus() == ElectionStatus.COMPLETED) {
            calculateAndSaveResult(saved);
        }
        return saved;
    }

    @Transactional
    public void deleteElection(Long id) {
        if (!electionRepository.existsById(id)) {
            throw new IllegalArgumentException("Election not found with id: " + id);
        }
        resultRepository.deleteByElectionId(id);
        voteRepository.deleteByElection_Id(id);
        candidateRepository.deleteByElectionId(id);
        electionRepository.deleteById(id);
    }

    /**
     * Manually starts an election immediately by adjusting start/end times.
     */
    @Transactional
    public Election startElectionManually(Long electionId) {
        Election election = getElectionById(electionId);
        if (election.getStatus() == ElectionStatus.COMPLETED) {
            throw new IllegalStateException("Completed elections cannot be restarted.");
        }

        election.setStartTime(LocalDateTime.now());
        // If end time is somehow in the past, extend it by 1 day
        if (election.getEndTime().isBefore(LocalDateTime.now())) {
            election.setEndTime(LocalDateTime.now().plusDays(1));
        }
        election.setStatus(ElectionStatus.ACTIVE);
        return electionRepository.save(election);
    }

    /**
     * Manually ends an election immediately by setting endTime to now and calculating result.
     */
    @Transactional
    public Election endElectionManually(Long electionId) {
        Election election = getElectionById(electionId);
        if (election.getStatus() == ElectionStatus.COMPLETED) {
            return election; // Already finished
        }

        election.setEndTime(LocalDateTime.now());
        election.setStatus(ElectionStatus.COMPLETED);
        Election saved = electionRepository.save(election);
        
        // Formulate and save final results
        calculateAndSaveResult(saved);
        
        return saved;
    }

    /**
     * Helper to reconcile election timelines with current time.
     */
    @Transactional
    public void refreshElectionStatuses() {
        List<Election> elections = electionRepository.findAll();
        LocalDateTime now = LocalDateTime.now();

        for (Election election : elections) {
            ElectionStatus oldStatus = election.getStatus();
            if (oldStatus == ElectionStatus.COMPLETED) {
                continue; // Do not recalculate finalised elections
            }

            if (now.isAfter(election.getEndTime())) {
                election.setStatus(ElectionStatus.COMPLETED);
                electionRepository.save(election);
                calculateAndSaveResult(election);
            } else if (now.isAfter(election.getStartTime()) && now.isBefore(election.getEndTime())) {
                if (oldStatus != ElectionStatus.ACTIVE) {
                    election.setStatus(ElectionStatus.ACTIVE);
                    electionRepository.save(election);
                }
            } else {
                if (oldStatus != ElectionStatus.UPCOMING) {
                    election.setStatus(ElectionStatus.UPCOMING);
                    electionRepository.save(election);
                }
            }
        }
    }

    /**
     * Tallies votes, determines the winner, and creates a Result record.
     */
    private void calculateAndSaveResult(Election election) {
        // If results record already exists, skip to prevent duplicate declarations
        if (resultRepository.findByElectionId(election.getId()).isPresent()) {
            return;
        }

        List<Candidate> candidates = candidateRepository.findByElectionId(election.getId());
        Candidate winner = null;
        long maxVotes = -1;
        long totalVotes = voteRepository.countByElection_Id(election.getId());
        boolean isTie = false;

        for (Candidate c : candidates) {
            long votes = voteRepository.countByCandidate_Id(c.getId());
            if (votes > maxVotes) {
                maxVotes = votes;
                winner = c;
                isTie = false;
            } else if (votes == maxVotes && votes > 0) {
                isTie = true;
            }
        }

        // If no votes were cast at all, there is no winner
        if (totalVotes == 0) {
            winner = null;
        } else if (isTie) {
            winner = null; // Mark winner as null for ties, representing a draw in the DB
        }

        Result result = new Result(election, winner, (int) totalVotes);
        resultRepository.save(result);
    }
}
