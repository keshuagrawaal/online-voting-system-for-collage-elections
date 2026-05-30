package com.college.voting.repository;

import com.college.voting.model.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ResultRepository extends JpaRepository<Result, Long> {
    Optional<Result> findByElectionId(Long electionId);
    void deleteByElectionId(Long electionId);
}
