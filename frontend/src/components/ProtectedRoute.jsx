import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={spinnerContainerStyle}>
        <div style={spinnerStyle}></div>
        <p style={spinnerTextStyle}>Verifying Secure Session...</p>
      </div>
    );
  }

  // Redirect to login if unauthenticated
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Role verification check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
  }

  // Voter Status checking: PENDING students are locked from voting features
  if (user.role === 'STUDENT' && user.status !== 'APPROVED') {
    if (location.pathname !== '/voter-status') {
      return <Navigate to="/voter-status" replace />;
    }
  }

  return children;
};

// Premium visual styles for loading spinner
const spinnerContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100vh',
  width: '100vw',
  backgroundColor: '#0a0e17',
  gap: '1.5rem',
};

const spinnerStyle = {
  width: '50px',
  height: '50px',
  border: '3px solid rgba(139, 92, 246, 0.1)',
  borderTop: '3px solid #8b5cf6',
  borderRadius: '50%',
  animation: 'spin 1s linear infinite',
};

const spinnerTextStyle = {
  color: '#9ca3af',
  fontFamily: "'Outfit', sans-serif",
  fontSize: '1.1rem',
  letterSpacing: '0.05em',
};

// Add standard keyframe spinner CSS directly to document body if not present
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

export default ProtectedRoute;
