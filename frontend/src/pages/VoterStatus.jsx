import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const VoterStatus = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  if (!user) return null;

  const handleRefresh = async () => {
    setChecking(true);
    try {
      const refreshed = await refreshUser();
      if (refreshed && refreshed.status === 'APPROVED') {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChecking(false);
    }
  };

  const isPending = user.status === 'PENDING';

  return (
    <div style={pageWrapperStyle}>
      <div className="glass-container" style={containerStyle}>
        
        <div style={iconContainerStyle}>
          {isPending ? (
            <span style={iconPendingStyle}>⏳</span>
          ) : (
            <span style={iconRejectedStyle}>❌</span>
          )}
        </div>

        <h1 style={titleStyle}>
          {isPending ? 'Voter Registration Pending' : 'Registration Rejected'}
        </h1>
        
        <div className={`badge ${isPending ? 'badge-upcoming' : 'badge-rejected'}`} style={badgeStyle}>
          Status: {user.status}
        </div>

        <p style={descriptionStyle}>
          {isPending ? (
            "Thank you for registering. A collegiate administrator is currently validating your student ID and email address. Once verified, you will be approved to participate in active campus elections."
          ) : (
            "We were unable to approve your voter registration. Your submitted details or student credentials did not match college records. Please reach out to the campus election board or IT helpdesk."
          )}
        </p>

        {isPending ? (
          <div style={actionsStyle}>
            <button 
              onClick={handleRefresh} 
              disabled={checking} 
              className="btn-primary" 
              style={refreshBtnStyle}
            >
              {checking ? 'Polling Server...' : 'Check Approval Status'}
            </button>
            
            <button onClick={logout} className="btn-secondary" style={logoutBtnStyle}>
              Log Out
            </button>
          </div>
        ) : (
          <button onClick={logout} className="btn-primary" style={logoutBtnStyle}>
            Log Out & Return
          </button>
        )}

      </div>
    </div>
  );
};

// Vetting Portal Styles
const pageWrapperStyle = {
  minHeight: '100vh',
  width: '100vw',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '2rem 1rem',
  backgroundColor: '#0a0e17',
};

const containerStyle = {
  width: '100%',
  maxWidth: '500px',
  textAlign: 'center',
  backgroundColor: 'rgba(18, 24, 36, 0.75)',
};

const iconContainerStyle = {
  marginBottom: '1.5rem',
};

const iconPendingStyle = {
  fontSize: '4.5rem',
  display: 'inline-block',
  animation: 'float 3s ease-in-out infinite',
  filter: 'drop-shadow(0 4px 16px rgba(245, 158, 11, 0.35))',
};

const iconRejectedStyle = {
  fontSize: '4.5rem',
  display: 'inline-block',
  filter: 'drop-shadow(0 4px 16px rgba(239, 68, 68, 0.35))',
};

const titleStyle = {
  fontSize: '1.8rem',
  fontWeight: 700,
  fontFamily: "'Outfit', sans-serif",
  marginBottom: '0.75rem',
  color: '#f3f4f6',
};

const badgeStyle = {
  fontSize: '0.8rem',
  padding: '0.35rem 1rem',
  marginBottom: '1.5rem',
};

const descriptionStyle = {
  color: '#9ca3af',
  fontSize: '1rem',
  lineHeight: 1.6,
  marginBottom: '2rem',
};

const actionsStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1rem',
};

const refreshBtnStyle = {
  width: '100%',
};

const logoutBtnStyle = {
  width: '100%',
};

// Add float animation to floating hourglass icon
if (typeof document !== 'undefined') {
  const floatAnim = document.createElement('style');
  floatAnim.textContent = `
    @keyframes float {
      0% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
      100% { transform: translateY(0px); }
    }
  `;
  document.head.appendChild(floatAnim);
}

export default VoterStatus;
