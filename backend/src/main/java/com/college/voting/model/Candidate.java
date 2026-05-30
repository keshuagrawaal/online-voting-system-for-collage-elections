package com.college.voting.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "candidates")
public class Candidate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "election_id", nullable = false)
    private Election election;

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String name;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String manifesto;

    @Size(max = 100)
    @Column(name = "party_affiliation", length = 100)
    private String partyAffiliation;

    @Size(max = 255)
    @Column(name = "photo_url", length = 255)
    private String photoUrl;

    // Constructors
    public Candidate() {}

    public Candidate(Election election, String name, String manifesto, String partyAffiliation, String photoUrl) {
        this.election = election;
        this.name = name;
        this.manifesto = manifesto;
        this.partyAffiliation = partyAffiliation;
        this.photoUrl = photoUrl;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Election getElection() { return election; }
    public void setElection(Election election) { this.election = election; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getManifesto() { return manifesto; }
    public void setManifesto(String manifesto) { this.manifesto = manifesto; }

    public String getPartyAffiliation() { return partyAffiliation; }
    public void setPartyAffiliation(String partyAffiliation) { this.partyAffiliation = partyAffiliation; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
}
