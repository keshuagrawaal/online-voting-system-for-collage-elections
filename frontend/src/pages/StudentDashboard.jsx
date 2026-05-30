import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const StudentDashboard = () => {
  const [elections, setElections] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedTab, setSelectedTab] = useState('ACTIVE'); // 'ACTIVE', 'UPCOMING', 'COMPLETED'
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Voting Modal States
  const [votingModalOpen, setVotingModalOpen] = useState(false);
  const [targetElection, setTargetElection] = useState(null);
  const [targetCandidate, setTargetCandidate] = useState(null);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [voteConfirmed, setVoteConfirmed] = useState(false);

  const navigate = useNavigate();

  // Load Dashboard Data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const electionsRes = await api.get('/voter/elections');
      setElections(electionsRes.data);

      const historyRes = await api.get('/voter/history');
      setHistory(historyRes.data);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load election details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const openVoteModal = (election, candidate) => {
    setTargetElection(election);
    setTargetCandidate(candidate);
    setVoteConfirmed(false);
    setVotingModalOpen(true);
  };

  const closeVoteModal = () => {
    setVotingModalOpen(false);
    setTargetElection(null);
    setTargetCandidate(null);
  };

  const handleConfirmVote = async () => {
    if (!targetElection || !targetCandidate) return;

    setSubmittingVote(true);
    try {
      await api.post('/voter/votes', {
        electionId: targetElection.id,
        candidateId: targetCandidate.id
      });
      
      // Vote successful! Trigger checkmark screen
      setVoteConfirmed(true);
      
      // Reload lists after confirmation delays
      setTimeout(() => {
        closeVoteModal();
        loadDashboardData();
      }, 3000);

    } catch (err) {
      alert(err.response?.data?.message || 'Error occurred while submitting your vote.');
      closeVoteModal();
    } finally {
      setSubmittingVote(false);
    }
  };

  // Filter elections list
  const filteredElections = elections.filter(e => e.status === selectedTab);

  return (
    <>
      <Navbar />
      <div style={layoutWrapperStyle}>
        
        {/* Top Header Card */}
        <section style={welcomeBannerStyle}>
          <h2 style={welcomeTitleStyle}>Student Voting Dashboard</h2>
          <p style={welcomeSubtitleStyle}>Exercise your democratic right securely and anonymously.</p>
        </section>

        {/* Dashboard Tabs */}
        <div style={dashboardTabsStyle}>
          <button 
            onClick={() => setSelectedTab('ACTIVE')} 
            style={{...tabStyle, color: selectedTab === 'ACTIVE' ? '#8b5cf6' : '#9ca3af', borderBottomColor: selectedTab === 'ACTIVE' ? '#8b5cf6' : 'transparent'}}
          >
            Active Elections 🗳️
          </button>
          <button 
            onClick={() => setSelectedTab('UPCOMING')} 
            style={{...tabStyle, color: selectedTab === 'UPCOMING' ? '#8b5cf6' : '#9ca3af', borderBottomColor: selectedTab === 'UPCOMING' ? '#8b5cf6' : 'transparent'}}
          >
            Upcoming Campaigns ⏳
          </button>
          <button 
            onClick={() => setSelectedTab('COMPLETED')} 
            style={{...tabStyle, color: selectedTab === 'COMPLETED' ? '#8b5cf6' : '#9ca3af', borderBottomColor: selectedTab === 'COMPLETED' ? '#8b5cf6' : 'transparent'}}
          >
            Closed Elections 📊
          </button>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div style={spinnerContainerStyle}>
            <div style={spinnerStyle}></div>
          </div>
        ) : errorMsg ? (
          <div style={errorCardStyle}>{errorMsg}</div>
        ) : (
          <div style={contentGridStyle}>
            
            {/* Primary Elections Feed */}
            <div style={feedColumnStyle}>
              {filteredElections.length === 0 ? (
                <div className="glass-card" style={emptyCardStyle}>
                  No elections are currently {selectedTab.toLowerCase()}.
                </div>
              ) : (
                filteredElections.map(election => (
                  <div key={election.id} className="glass-card" style={electionCardStyle}>
                    
                    {/* Header */}
                    <div style={electionHeaderStyle}>
                      <div>
                        <h3 style={electionTitleStyle}>{election.title}</h3>
                        <span className={`badge ${
                          election.status === 'ACTIVE' ? (election.hasVoted ? 'badge-completed' : 'badge-active') :
                          election.status === 'UPCOMING' ? 'badge-upcoming' : 'badge-completed'
                        }`}>
                          {election.status === 'ACTIVE' ? (election.hasVoted ? 'Voted' : 'Active') : election.status}
                        </span>
                      </div>

                      {election.status === 'COMPLETED' && (
                        <button 
                          onClick={() => navigate(`/results/${election.id}`)}
                          className="btn-primary" 
                          style={resultBtnStyle}
                        >
                          View Results
                        </button>
                      )}
                    </div>

                    <p style={electionDescStyle}>{election.description}</p>
                    
                    <div style={timelineInfoStyle}>
                      <span>📅 Start: {new Date(election.startTime).toLocaleString()}</span>
                      <span>📅 End: {new Date(election.endTime).toLocaleString()}</span>
                    </div>

                    {/* Candidate Grid */}
                    <div style={candidatesSectionStyle}>
                      <h4 style={sectionTitleStyle}>Candidates & Manifestos</h4>
                      <div style={candidatesGridStyle}>
                        {election.candidates.map(candidate => (
                          <div key={candidate.id} style={candidateCardStyle}>
                            <img
                              src={candidate.photoUrl || 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80'}
                              alt={candidate.name}
                              style={avatarStyle}
                            />
                            <h5 style={candNameStyle}>{candidate.name}</h5>
                            <span style={candPartyStyle}>{candidate.partyAffiliation}</span>
                            <p style={candManifestoStyle}>"{candidate.manifesto}"</p>
                            
                            {election.status === 'ACTIVE' && (
                              <button 
                                onClick={() => openVoteModal(election, candidate)}
                                disabled={election.hasVoted}
                                className="btn-primary" 
                                style={{...voteActionBtnStyle, background: election.hasVoted ? '#1f2937' : 'var(--grad-primary)'}}
                              >
                                {election.hasVoted ? 'Vote Casted' : 'Cast Vote'}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>

            {/* Side Column: Personal History */}
            <div style={sidebarColumnStyle}>
              <div className="glass-card" style={historyCardStyle}>
                <h3 style={sidebarTitleStyle}>My Voting History</h3>
                {history.length === 0 ? (
                  <p style={historyEmptyStyle}>You haven't participated in any elections yet.</p>
                ) : (
                  <ul style={historyListStyle}>
                    {history.map(item => (
                      <li key={item.id} style={historyItemStyle}>
                        <div style={historyDotStyle}></div>
                        <div>
                          <div style={historyTitleStyle}>{item.electionTitle}</div>
                          <div style={historyDateStyle}>Casted: {new Date(item.castedAt).toLocaleString()}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* SECURE VOTING CONFIRMATION OVERLAY MODAL */}
      {votingModalOpen && targetElection && targetCandidate && (
        <div style={overlayStyle}>
          <div className="glass-container" style={modalContainerStyle}>
            {!voteConfirmed ? (
              <>
                <h3 style={modalTitleStyle}>🔒 Secure Vote Confirmation</h3>
                
                <div style={confirmationBoxStyle}>
                  <p style={warningTextStyle}>
                    You are casting your vote for the following candidate in the <strong>{targetElection.title}</strong>:
                  </p>
                  
                  <div style={candHighlightBoxStyle}>
                    <h4 style={highlightNameStyle}>{targetCandidate.name}</h4>
                    <span style={highlightPartyStyle}>{targetCandidate.partyAffiliation}</span>
                  </div>

                  <p style={cautionTextStyle}>
                    ⚠️ Security Notice: College elections enforce **One Person, One Vote**. This action is irreversible. You cannot edit, delete, or re-cast your vote after confirmation.
                  </p>
                </div>

                <div style={modalActionsStyle}>
                  <button 
                    onClick={handleConfirmVote} 
                    disabled={submittingVote} 
                    className="btn-primary"
                    style={confirmBtnStyle}
                  >
                    {submittingVote ? 'Encrypting & Cast...' : 'Confirm Vote Securely'}
                  </button>
                  <button onClick={closeVoteModal} className="btn-secondary" style={cancelBtnStyle}>
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <div style={successBoxStyle}>
                <div style={checkIconStyle}>✓</div>
                <h3 style={successTitleStyle}>Vote Casted Successfully!</h3>
                <p style={successDescStyle}>Your vote has been logged securely in the ledger. Thank you for participating!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

// UI CSS Styling Sheets
const layoutWrapperStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '3rem 2rem',
};

const welcomeBannerStyle = {
  marginBottom: '2rem',
};

const welcomeTitleStyle = {
  fontSize: '2.2rem',
  fontWeight: 800,
  color: '#f3f4f6',
  marginBottom: '0.4rem',
  fontFamily: "'Outfit', sans-serif",
};

const welcomeSubtitleStyle = {
  color: '#9ca3af',
  fontSize: '1.05rem',
};

const dashboardTabsStyle = {
  display: 'flex',
  gap: '1.5rem',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  marginBottom: '2.5rem',
};

const tabStyle = {
  background: 'none',
  border: 'none',
  borderBottom: '2.5px solid transparent',
  padding: '0.8rem 0',
  fontSize: '1.05rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontFamily: "'Outfit', sans-serif",
};

const contentGridStyle = {
  display: 'grid',
  gridTemplateColumns: '8fr 4fr',
  gap: '2.5rem',
};

const feedColumnStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2rem',
};

const sidebarColumnStyle = {
  display: 'flex',
  flexDirection: 'column',
};

const emptyCardStyle = {
  textAlign: 'center',
  padding: '4rem 2rem',
  color: '#9ca3af',
  fontSize: '1.1rem',
};

const electionCardStyle = {
  backgroundColor: 'rgba(18, 24, 36, 0.5)',
};

const electionHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  marginBottom: '1rem',
};

const electionTitleStyle = {
  fontSize: '1.4rem',
  fontWeight: 700,
  color: '#f3f4f6',
  marginBottom: '0.4rem',
};

const resultBtnStyle = {
  fontSize: '0.85rem',
  padding: '0.5rem 1rem',
};

const electionDescStyle = {
  color: '#9ca3af',
  fontSize: '0.95rem',
  marginBottom: '1.5rem',
  lineHeight: 1.6,
};

const timelineInfoStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5rem',
  fontSize: '0.825rem',
  color: '#6b7280',
  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
  paddingBottom: '1rem',
  marginBottom: '1.5rem',
};

const candidatesSectionStyle = {};

const sectionTitleStyle = {
  fontSize: '1rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#8b5cf6',
  marginBottom: '1rem',
  fontWeight: 700,
};

const candidatesGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
  gap: '1.25rem',
};

const candidateCardStyle = {
  backgroundColor: 'rgba(10, 14, 23, 0.4)',
  border: '1px solid rgba(255, 255, 255, 0.05)',
  borderRadius: '10px',
  padding: '1.25rem',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  transition: 'all 0.2s ease',
};

const avatarStyle = {
  objectFit: 'cover',
  backgroundColor: 'rgba(20, 184, 166, 0.12)',
  borderRadius: '50%',
  width: '60px',
  height: '60px',
  marginBottom: '0.75rem',
};

const candNameStyle = {
  fontSize: '1.05rem',
  fontWeight: 600,
  color: '#f3f4f6',
};

const candPartyStyle = {
  fontSize: '0.75rem',
  color: '#06b6d4',
  textTransform: 'uppercase',
  fontWeight: 700,
  letterSpacing: '0.05em',
  marginBottom: '0.75rem',
};

const candManifestoStyle = {
  fontSize: '0.8rem',
  color: '#9ca3af',
  fontStyle: 'italic',
  lineHeight: 1.5,
  flexGrow: 1,
  marginBottom: '1.25rem',
};

const voteActionBtnStyle = {
  width: '100%',
  fontSize: '0.85rem',
  padding: '0.5rem 0',
};

const historyCardStyle = {
  backgroundColor: 'rgba(18, 24, 36, 0.5)',
};

const sidebarTitleStyle = {
  fontSize: '1.2rem',
  marginBottom: '1.25rem',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  paddingBottom: '0.5rem',
};

const historyEmptyStyle = {
  fontSize: '0.9rem',
  color: '#6b7280',
};

const historyListStyle = {
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const historyItemStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: '0.75rem',
};

const historyDotStyle = {
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: '#10b981',
  marginTop: '0.4rem',
  boxShadow: '0 0 8px #10b981',
};

const historyTitleStyle = {
  fontSize: '0.875rem',
  fontWeight: 600,
  color: '#f3f4f6',
};

const historyDateStyle = {
  fontSize: '0.75rem',
  color: '#6b7280',
};

// Overlay Styles for secure voting Confirmation
const overlayStyle = {
  position: 'fixed',
  top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.8)',
  zIndex: 1000,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '1rem',
};

const modalContainerStyle = {
  width: '100%',
  maxWidth: '480px',
  backgroundColor: '#121824',
  animation: 'scale-up 0.3s ease',
};

const modalTitleStyle = {
  fontSize: '1.4rem',
  marginBottom: '1.5rem',
  textAlign: 'center',
  fontFamily: "'Outfit', sans-serif",
};

const confirmationBoxStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
};

const warningTextStyle = {
  fontSize: '0.95rem',
  color: '#9ca3af',
  lineHeight: 1.5,
};

const candHighlightBoxStyle = {
  backgroundColor: 'rgba(139, 92, 246, 0.1)',
  border: '1px dashed #8b5cf6',
  borderRadius: '8px',
  padding: '1.25rem',
  textAlign: 'center',
};

const highlightNameStyle = {
  fontSize: '1.3rem',
  fontWeight: 700,
  color: '#f3f4f6',
  marginBottom: '0.2rem',
};

const highlightPartyStyle = {
  fontSize: '0.85rem',
  color: '#06b6d4',
  fontWeight: 700,
  textTransform: 'uppercase',
};

const cautionTextStyle = {
  fontSize: '0.8rem',
  color: '#f59e0b',
  backgroundColor: 'rgba(245, 158, 11, 0.08)',
  border: '1px solid rgba(245, 158, 11, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem',
  lineHeight: 1.5,
};

const modalActionsStyle = {
  display: 'flex',
  gap: '1rem',
  marginTop: '2rem',
};

const confirmBtnStyle = {
  flex: 2,
};

const cancelBtnStyle = {
  flex: 1,
};

const successBoxStyle = {
  textAlign: 'center',
  padding: '2rem 1rem',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '1rem',
};

const checkIconStyle = {
  width: '60px',
  height: '60px',
  borderRadius: '50%',
  backgroundColor: 'rgba(16, 185, 129, 0.15)',
  border: '2px solid #10b981',
  color: '#10b981',
  fontSize: '2rem',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  fontWeight: 'bold',
  boxShadow: '0 0 16px rgba(16, 185, 129, 0.3)',
};

const successTitleStyle = {
  fontSize: '1.5rem',
  color: '#f3f4f6',
};

const successDescStyle = {
  color: '#9ca3af',
  fontSize: '0.9rem',
  lineHeight: 1.5,
};

// Loading components styles
const spinnerContainerStyle = {
  display: 'flex',
  justifyContent: 'center',
  padding: '4rem 0',
};

const spinnerStyle = {
  width: '40px',
  height: '40px',
  border: '3px solid rgba(139, 92, 246, 0.1)',
  borderTop: '3px solid #8b5cf6',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
};

const errorCardStyle = {
  backgroundColor: 'rgba(239, 68, 68, 0.1)',
  color: '#ef4444',
  border: '1px solid rgba(239, 68, 68, 0.2)',
  padding: '1.5rem',
  borderRadius: '12px',
  textAlign: 'center',
};

// Add standard scale up keyframes for modal overlay
if (typeof document !== 'undefined') {
  const scaleAnim = document.createElement('style');
  scaleAnim.textContent = `
    @keyframes scale-up {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  `;
  document.head.appendChild(scaleAnim);
}

// Media responsive updates
if (typeof document !== 'undefined') {
  const mediaStyle = document.createElement('style');
  mediaStyle.textContent = `
    @media (max-width: 992px) {
      div[style*="gridTemplateColumns: 8fr 4fr"] {
        grid-template-columns: 1fr !important;
      }
    }
  `;
  document.head.appendChild(mediaStyle);
}

export default StudentDashboard;
