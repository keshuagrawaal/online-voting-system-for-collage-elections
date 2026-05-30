package com.college.voting.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "results")
public class Result {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "election_id", nullable = false, unique = true)
    private Election election;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "winner_candidate_id")
    private Candidate winnerCandidate; // NULL in case of a tie or no votes cast

    @Column(name = "total_votes", nullable = false)
    private Integer totalVotes = 0;

    @Column(name = "declared_at", updatable = false)
    private LocalDateTime declaredAt = LocalDateTime.now();

    // Constructors
    public Result() {}

    public Result(Election election, Candidate winnerCandidate, Integer totalVotes) {
        this.election = election;
        this.winnerCandidate = winnerCandidate;
        this.totalVotes = totalVotes;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Election getElection() { return election; }
    public void setElection(Election election) { this.election = election; }

    public Candidate getWinnerCandidate() { return winnerCandidate; }
    public void setWinnerCandidate(Candidate winnerCandidate) { this.winnerCandidate = winnerCandidate; }

    public Integer getTotalVotes() { return totalVotes; }
    public void setTotalVotes(Integer totalVotes) { this.totalVotes = totalVotes; }

    public LocalDateTime getDeclaredAt() { return declaredAt; }
    public void setDeclaredAt(LocalDateTime declaredAt) { this.declaredAt = declaredAt; }
}
