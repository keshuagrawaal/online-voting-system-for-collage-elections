package com.college.voting.dto;

import java.time.LocalDateTime;

public class VoteHistoryDto {
    private Long id;
    private Long electionId;
    private String electionTitle;
    private Long candidateId;
    private String candidateName;
    private LocalDateTime castedAt;

    public VoteHistoryDto(Long id, Long electionId, String electionTitle, Long candidateId, String candidateName, LocalDateTime castedAt) {
        this.id = id;
        this.electionId = electionId;
        this.electionTitle = electionTitle;
        this.candidateId = candidateId;
        this.candidateName = candidateName;
        this.castedAt = castedAt;
    }

    public Long getId() { return id; }
    public Long getElectionId() { return electionId; }
    public String getElectionTitle() { return electionTitle; }
    public Long getCandidateId() { return candidateId; }
    public String getCandidateName() { return candidateName; }
    public LocalDateTime getCastedAt() { return castedAt; }
}
