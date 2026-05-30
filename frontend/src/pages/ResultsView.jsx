import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const ResultsView = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Results
  const fetchResultsData = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/results/${id}`);
      setResults(response.data);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load election results. Verify election status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResultsData();
  }, [id]);

  const handleBackRedirect = () => {
    if (user && user.role === 'ADMIN') {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <>
      <Navbar />
      <div style={layoutWrapperStyle}>
        
        {/* Navigation Action */}
        <div style={backWrapperStyle}>
          <button onClick={handleBackRedirect} className="btn-secondary" style={backBtnStyle}>
            ⬅️ Back to Dashboard
          </button>
        </div>

        {/* Loading / Error States */}
        {loading ? (
          <div style={spinnerContainerStyle}>
            <div style={spinnerStyle}></div>
          </div>
        ) : errorMsg ? (
          <div style={errorCardStyle}>{errorMsg}</div>
        ) : !results ? (
          <div style={errorCardStyle}>No results compiled for this election.</div>
        ) : (
          <div style={resultsContainerStyle}>
            
            {/* 1. Header Board */}
            <div className="glass-card" style={headerCardStyle}>
              <span className={`badge ${results.electionStatus === 'ACTIVE' ? 'badge-active' : 'badge-completed'}`} style={badgeStyle}>
                {results.electionStatus === 'ACTIVE' ? 'Live Tallying' : 'Election Ended'}
              </span>
              <h2 style={titleStyle}>{results.electionTitle}</h2>
              <p style={totalVotesStyle}>Total Votes Tabulated: <strong>{results.totalVotes}</strong></p>
            </div>

            {/* 2. Winner Declaration Card (Only for closed or if votes cast) */}
            {results.electionStatus === 'COMPLETED' && (
              <div className="glass-card shimmer-effect" style={winnerCardStyle}>
                <div style={trophyStyle}>🏆</div>
                <div>
                  <span style={winnerPreStyle}>FINAL WINNER DECLARED</span>
                  <h3 style={winnerNameStyle}>{results.winnerName}</h3>
                  <span style={winnerPartyStyle}>Slate: {results.winnerParty}</span>
                </div>
              </div>
            )}

            {results.electionStatus === 'ACTIVE' && (
              <div className="glass-card" style={liveWarningCardStyle}>
                <span style={liveWarningDotStyle}></span>
                <div>
                  <h4 style={liveWarningTitleStyle}>Real-Time Visualizations Active</h4>
                  <p style={liveWarningDescStyle}>
                    Voter participation is ongoing. Metrics shown are real-time, encrypted tallies of currently cast ballots.
                  </p>
                </div>
              </div>
            )}

            {/* 3. Custom Graphical Progress Charts */}
            <section className="glass-card" style={chartsCardStyle}>
              <h3 style={sectionTitleStyle}>🗳️ Ballots Distribution Chart</h3>
              
              {results.totalVotes === 0 ? (
                <div style={emptyVotesStyle}>
                  🗳️ No votes have been cast in this election event yet.
                </div>
              ) : (
                <div style={barsListStyle}>
                  {results.candidateResults.map(cand => {
                    const percentage = results.totalVotes > 0 
                      ? Math.round((cand.votesCount / results.totalVotes) * 100) 
                      : 0;

                    return (
                      <div key={cand.id} style={barItemStyle}>
                        
                        <div style={barLabelRowStyle}>
                          <div>
                            <span style={barCandNameStyle}>{cand.name}</span>
                            <span style={barPartyNameStyle}>{cand.partyAffiliation}</span>
                          </div>
                          <span style={barCountStyle}>
                            <strong>{cand.votesCount}</strong> votes ({percentage}%)
                          </span>
                        </div>

                        {/* Visual Progress Track */}
                        <div style={barTrackStyle}>
                          <div 
                            style={{
                              ...barFillStyle, 
                              width: `${percentage}%`,
                              background: results.winnerName === cand.name ? 'linear-gradient(90deg, #f59e0b, #d97706)' : 'linear-gradient(90deg, #8b5cf6, #3b82f6)'
                            }}
                          ></div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </section>

          </div>
        )}

      </div>
    </>
  );
};

// UI Styling Specifications
const layoutWrapperStyle = {
  maxWidth: '800px',
  margin: '0 auto',
  padding: '3rem 2rem',
};

const backWrapperStyle = {
  marginBottom: '2rem',
};

const backBtnStyle = {
  fontSize: '0.85rem',
  padding: '0.5rem 1.25rem',
};

const resultsContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2rem',
};

const headerCardStyle = {
  backgroundColor: 'rgba(18, 24, 36, 0.4)',
  textAlign: 'center',
  padding: '2.5rem',
};

const badgeStyle = {
  marginBottom: '1rem',
};

const titleStyle = {
  fontSize: '1.8rem',
  fontWeight: 800,
  color: '#f3f4f6',
  marginBottom: '0.4rem',
  fontFamily: "'Outfit', sans-serif",
};

const totalVotesStyle = {
  color: '#9ca3af',
  fontSize: '1rem',
};

const winnerCardStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '2rem',
  border: '1px solid rgba(245, 158, 11, 0.3)',
  backgroundColor: 'rgba(245, 158, 11, 0.05)',
  padding: '2rem',
};

const trophyStyle = {
  fontSize: '3.5rem',
  filter: 'drop-shadow(0 0 12px rgba(245, 158, 11, 0.5))',
  animation: 'wiggle 2s ease infinite',
};

const winnerPreStyle = {
  fontSize: '0.75rem',
  fontWeight: 700,
  letterSpacing: '0.1em',
  color: '#f59e0b',
  textTransform: 'uppercase',
  display: 'block',
  marginBottom: '0.2rem',
};

const winnerNameStyle = {
  fontSize: '1.6rem',
  fontWeight: 800,
  color: '#f3f4f6',
  fontFamily: "'Outfit', sans-serif",
};

const winnerPartyStyle = {
  fontSize: '0.85rem',
  color: '#06b6d4',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 700,
};

const liveWarningCardStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
  border: '1px solid rgba(59, 130, 246, 0.2)',
  backgroundColor: 'rgba(59, 130, 246, 0.05)',
  padding: '1.25rem',
};

const liveWarningDotStyle = {
  width: '12px',
  height: '12px',
  borderRadius: '50%',
  backgroundColor: '#3b82f6',
  boxShadow: '0 0 10px #3b82f6',
  animation: 'pulse-ring 1.5s infinite',
  flexShrink: 0,
};

const liveWarningTitleStyle = {
  fontSize: '0.95rem',
  fontWeight: 700,
  color: '#f3f4f6',
  marginBottom: '0.15rem',
};

const liveWarningDescStyle = {
  fontSize: '0.85rem',
  color: '#9ca3af',
  lineHeight: 1.4,
};

const chartsCardStyle = {
  backgroundColor: 'rgba(18, 24, 36, 0.4)',
};

const sectionTitleStyle = {
  fontSize: '1.1rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: '#8b5cf6',
  borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
  paddingBottom: '0.75rem',
  marginBottom: '1.75rem',
};

const emptyVotesStyle = {
  textAlign: 'center',
  padding: '3rem 1rem',
  color: '#6b7280',
  fontStyle: 'italic',
};

const barsListStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.75rem',
};

const barItemStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.6rem',
};

const barLabelRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
};

const barCandNameStyle = {
  fontSize: '1.05rem',
  fontWeight: 600,
  color: '#f3f4f6',
  display: 'block',
};

const barPartyNameStyle = {
  fontSize: '0.75rem',
  color: '#06b6d4',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 700,
};

const barCountStyle = {
  fontSize: '0.9rem',
  color: '#9ca3af',
};

const barTrackStyle = {
  height: '10px',
  width: '100%',
  backgroundColor: 'rgba(255, 255, 255, 0.04)',
  borderRadius: '9999px',
  overflow: 'hidden',
  border: '1px solid rgba(255, 255, 255, 0.06)',
};

const barFillStyle = {
  height: '100%',
  borderRadius: '9999px',
  transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
};

// Loading styles
const spinnerContainerStyle = {
  display: 'flex',
  justifyContent: 'center',
  padding: '6rem 0',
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

// Add CSS animations directly
if (typeof document !== 'undefined') {
  const animations = document.createElement('style');
  animations.textContent = `
    @keyframes wiggle {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-5deg); }
      75% { transform: rotate(5deg); }
    }
  `;
  document.head.appendChild(animations);
}

export default ResultsView;
