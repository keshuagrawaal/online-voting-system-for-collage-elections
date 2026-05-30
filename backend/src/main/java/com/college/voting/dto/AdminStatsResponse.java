package com.college.voting.dto;

public class AdminStatsResponse {
    private Long totalStudents;
    private Long pendingStudents;
    private Long totalElections;
    private Long activeElections;
    private Long totalVotesCast;

    public AdminStatsResponse(Long totalStudents, Long pendingStudents, Long totalElections, Long activeElections, Long totalVotesCast) {
        this.totalStudents = totalStudents;
        this.pendingStudents = pendingStudents;
        this.totalElections = totalElections;
        this.activeElections = activeElections;
        this.totalVotesCast = totalVotesCast;
    }

    // Getters and Setters
    public Long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(Long totalStudents) { this.totalStudents = totalStudents; }

    public Long getPendingStudents() { return pendingStudents; }
    public void setPendingStudents(Long pendingStudents) { this.pendingStudents = pendingStudents; }

    public Long getTotalElections() { return totalElections; }
    public void setTotalElections(Long totalElections) { this.totalElections = totalElections; }

    public Long getActiveElections() { return activeElections; }
    public void setActiveElections(Long activeElections) { this.activeElections = activeElections; }

    public Long getTotalVotesCast() { return totalVotesCast; }
    public void setTotalVotesCast(Long totalVotesCast) { this.totalVotesCast = totalVotesCast; }
}
