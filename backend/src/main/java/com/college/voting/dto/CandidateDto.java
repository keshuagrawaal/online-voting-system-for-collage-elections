package com.college.voting.dto;

public class CandidateDto {
    private Long id;
    private Long electionId;
    private String name;
    private String manifesto;
    private String partyAffiliation;
    private String photoUrl;
    private Long votesCount; // Used on Results dashboard

    public CandidateDto() {}

    public CandidateDto(Long id, Long electionId, String name, String manifesto, String partyAffiliation, String photoUrl, Long votesCount) {
        this.id = id;
        this.electionId = electionId;
        this.name = name;
        this.manifesto = manifesto;
        this.partyAffiliation = partyAffiliation;
        this.photoUrl = photoUrl;
        this.votesCount = votesCount;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getElectionId() { return electionId; }
    public void setElectionId(Long electionId) { this.electionId = electionId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getManifesto() { return manifesto; }
    public void setManifesto(String manifesto) { this.manifesto = manifesto; }

    public String getPartyAffiliation() { return partyAffiliation; }
    public void setPartyAffiliation(String partyAffiliation) { this.partyAffiliation = partyAffiliation; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public Long getVotesCount() { return votesCount; }
    public void setVotesCount(Long votesCount) { this.votesCount = votesCount; }
}
