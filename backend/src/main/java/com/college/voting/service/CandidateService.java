package com.college.voting.service;

import com.college.voting.model.Candidate;
import com.college.voting.model.Election;
import com.college.voting.repository.CandidateRepository;
import com.college.voting.repository.ElectionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CandidateService {

    private final CandidateRepository candidateRepository;
    private final ElectionRepository electionRepository;

    public CandidateService(CandidateRepository candidateRepository, ElectionRepository electionRepository) {
        this.candidateRepository = candidateRepository;
        this.electionRepository = electionRepository;
    }

    @Transactional
    public Candidate addCandidate(Long electionId, Candidate candidate) {
        Election election = electionRepository.findById(electionId)
                .orElseThrow(() -> new IllegalArgumentException("Election not found with id: " + electionId));
        
        candidate.setElection(election);
        return candidateRepository.save(candidate);
    }

    @Transactional(readOnly = true)
    public List<Candidate> getCandidatesByElection(Long electionId) {
        if (!electionRepository.existsById(electionId)) {
            throw new IllegalArgumentException("Election not found with id: " + electionId);
        }
        return candidateRepository.findByElectionId(electionId);
    }

    @Transactional
    public void deleteCandidate(Long id) {
        if (!candidateRepository.existsById(id)) {
            throw new IllegalArgumentException("Candidate not found with id: " + id);
        }
        candidateRepository.deleteById(id);
    }
}
