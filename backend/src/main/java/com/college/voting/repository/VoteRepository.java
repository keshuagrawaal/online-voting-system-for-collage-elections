package com.college.voting.repository;

import com.college.voting.model.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    Boolean existsByStudent_IdAndElection_Id(Long studentId, Long electionId);
    Long countByElection_Id(Long electionId);
    Long countByCandidate_Id(Long candidateId);
    List<Vote> findByStudent_Id(Long studentId);
    void deleteByElection_Id(Long electionId);
    
    // Aggregation query: returns [candidateId, voteCount] pairings
    @Query("SELECT v.candidate.id, COUNT(v) FROM Vote v WHERE v.election.id = :electionId GROUP BY v.candidate.id")
    List<Object[]> countVotesGroupByCandidate(@Param("electionId") Long electionId);
}
