package com.college.voting.dto;

import java.util.List;

public class ElectionResultResponse {
    private Long electionId;
    private String electionTitle;
    private String electionStatus;
    private Long totalVotes;
    private List<CandidateDto> candidateResults;
    private String winnerName;
    private String winnerParty;
    private Boolean isDeclared = false;

    public ElectionResultResponse() {}

    public ElectionResultResponse(Long electionId, String electionTitle, String electionStatus, Long totalVotes, List<CandidateDto> candidateResults, String winnerName, String winnerParty, Boolean isDeclared) {
        this.electionId = electionId;
        this.electionTitle = electionTitle;
        this.electionStatus = electionStatus;
        this.totalVotes = totalVotes;
        this.candidateResults = candidateResults;
        this.winnerName = winnerName;
        this.winnerParty = winnerParty;
        this.isDeclared = isDeclared;
    }

    // Getters and Setters
    public Long getElectionId() { return electionId; }
    public void setElectionId(Long electionId) { this.electionId = electionId; }

    public String getElectionTitle() { return electionTitle; }
    public void setElectionTitle(String electionTitle) { this.electionTitle = electionTitle; }

    public String getElectionStatus() { return electionStatus; }
    public void setElectionStatus(String electionStatus) { this.electionStatus = electionStatus; }

    public Long getTotalVotes() { return totalVotes; }
    public void setTotalVotes(Long totalVotes) { this.totalVotes = totalVotes; }

    public List<CandidateDto> getCandidateResults() { return candidateResults; }
    public void setCandidateResults(List<CandidateDto> candidateResults) { this.candidateResults = candidateResults; }

    public String getWinnerName() { return winnerName; }
    public void setWinnerName(String winnerName) { this.winnerName = winnerName; }

    public String getWinnerParty() { return winnerParty; }
    public void setWinnerParty(String winnerParty) { this.winnerParty = winnerParty; }

    public Boolean getIsDeclared() { return isDeclared; }
    public void setIsDeclared(Boolean isDeclared) { this.isDeclared = isDeclared; }
}
