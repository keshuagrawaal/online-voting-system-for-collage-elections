package com.college.voting.service;

import com.college.voting.model.*;
import com.college.voting.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class VoteService {

	private final VoteRepository voteRepository;
	private final UserRepository userRepository;
	private final ElectionRepository electionRepository;
	private final CandidateRepository candidateRepository;

	public VoteService(VoteRepository voteRepository, UserRepository userRepository,
			ElectionRepository electionRepository, CandidateRepository candidateRepository) {
		this.voteRepository = voteRepository;
		this.userRepository = userRepository;
		this.electionRepository = electionRepository;
		this.candidateRepository = candidateRepository;
	}

	/**
	 * Secures and casts a vote. Enforces approved status, active election
	 * validation, and double vote blocks.
	 */
	@Transactional
	public Vote castVote(Long studentUserId, Long electionId, Long candidateId) {
		// 1. Validate voter existence and approval status
		User voter = userRepository.findById(studentUserId)
				.orElseThrow(() -> new IllegalArgumentException("Voter not found."));

		if (voter.getRole() != Role.STUDENT) {
			throw new IllegalArgumentException("Only student voter accounts can cast votes.");
		}

		if (voter.getStatus() != Status.APPROVED) {
			throw new IllegalStateException("Your voter account status is " + voter.getStatus()
					+ ". You can only vote after being APPROVED by an administrator.");
		}

		// 2. Validate election state
		Election election = electionRepository.findById(electionId)
				.orElseThrow(() -> new IllegalArgumentException("Election not found."));

		// Refresh status dynamically to ensure real-time start/end enforcement
		LocalDateTime now = LocalDateTime.now();
		if (now.isAfter(election.getEndTime())) {
			election.setStatus(ElectionStatus.COMPLETED);
			electionRepository.save(election);
		}

		if (election.getStatus() != ElectionStatus.ACTIVE) {
			throw new IllegalStateException(
					"Voting is blocked. This election is currently " + election.getStatus() + ".");
		}

		// 3. Validate candidate assignment
		Candidate candidate = candidateRepository.findById(candidateId)
				.orElseThrow(() -> new IllegalArgumentException("Candidate not found."));

		if (!candidate.getElection().getId().equals(electionId)) {
			throw new IllegalArgumentException("Selected candidate is not registered in this election.");
		}

		// 4. Strict application-level double-voting check
		if (voteRepository.existsByStudent_IdAndElection_Id(studentUserId, electionId)) {
			throw new IllegalStateException(
					"Duplicate Vote Blocked: You have already cast your vote in this election.");
		}

		// 5. Store vote securely
		Vote vote = new Vote(election, voter, candidate);
		return voteRepository.save(vote);
	}

	/**
	 * Retrieves all historically cast votes by a student.
	 */
	@Transactional(readOnly = true)
	public List<Vote> getStudentVotingHistory(Long studentUserId) {
		return voteRepository.findByStudent_Id(studentUserId);
	}
}
