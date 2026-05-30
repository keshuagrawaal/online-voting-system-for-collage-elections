package com.college.voting.dto;

import java.time.LocalDateTime;
import java.util.List;

public class ElectionDto {
    private Long id;
    private String title;
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status;
    private List<CandidateDto> candidates;
    private Boolean hasVoted = false; // Tells the React UI if the current user already voted

    public ElectionDto() {}

    public ElectionDto(Long id, String title, String description, LocalDateTime startTime, LocalDateTime endTime, String status, List<CandidateDto> candidates, Boolean hasVoted) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.startTime = startTime;
        this.endTime = endTime;
        this.status = status;
        this.candidates = candidates;
        this.hasVoted = hasVoted;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public List<CandidateDto> getCandidates() { return candidates; }
    public void setCandidates(List<CandidateDto> candidates) { this.candidates = candidates; }

    public Boolean getHasVoted() { return hasVoted; }
    public void setHasVoted(Boolean hasVoted) { this.hasVoted = hasVoted; }
}
