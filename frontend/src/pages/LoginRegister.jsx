import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginRegister = () => {
  const [isLoginTab, setIsLoginTab] = useState(true);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration specific states
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [role, setRole] = useState('STUDENT');

  // UI status states
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Frontend validations
  const validateForm = () => {
    if (!email.includes('@') || !email.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return false;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return false;
    }
    if (!isLoginTab) {
      if (!fullName.trim()) {
        setErrorMsg('Full name is required.');
        return false;
      }
      if (role === 'STUDENT' && !studentId.trim()) {
        setErrorMsg('Student ID is required for voters.');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLoginTab) {
        // Authenticate
        const user = await login(email, password);
        
        // Dynamic Role Routing
        if (user.role === 'ADMIN') {
          navigate('/admin');
        } else if (user.status === 'APPROVED') {
          navigate('/dashboard');
        } else {
          navigate('/voter-status');
        }
      } else {
        // Register Account
        await register(studentId, fullName, email, password, role);
        
        if (role === 'STUDENT') {
          setSuccessMsg('Account registered successfully! Note: Voter profiles require administrator approval before casting votes.');
          // Auto switch to login after warning delay
          setTimeout(() => {
            setIsLoginTab(true);
            setSuccessMsg('');
          }, 5000);
        } else {
          setSuccessMsg('Administrator account registered! You can now log in.');
          setTimeout(() => {
            setIsLoginTab(true);
            setSuccessMsg('');
          }, 3000);
        }
        
        // Clear fields
        setFullName('');
        setStudentId('');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setErrorMsg(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageWrapperStyle}>
      <div className="glass-container shimmer-effect" style={formContainerStyle}>
        
        <div style={headerStyle}>
          <span style={logoStyle}>🗳️</span>
          <h1 style={titleStyle}>CampusVote</h1>
          <p style={subtitleStyle}>Secure Collegiate Voting Portal</p>
        </div>

        {/* Tab Selection */}
        <div style={tabsWrapperStyle}>
          <button 
            onClick={() => { setIsLoginTab(true); setErrorMsg(''); setSuccessMsg(''); }}
            style={{...tabBtnStyle, borderBottomColor: isLoginTab ? '#8b5cf6' : 'transparent', color: isLoginTab ? '#f3f4f6' : '#9ca3af'}}
          >
            Sign In
          </button>
          <button 
            onClick={() => { setIsLoginTab(false); setErrorMsg(''); setSuccessMsg(''); }}
            style={{...tabBtnStyle, borderBottomColor: !isLoginTab ? '#8b5cf6' : 'transparent', color: !isLoginTab ? '#f3f4f6' : '#9ca3af'}}
          >
            Register
          </button>
        </div>

        {/* Notifications */}
        {errorMsg && (
          <div style={alertErrorStyle}>
            <span>⚠️</span> {errorMsg}
          </div>
        )}
        {successMsg && (
          <div style={alertSuccessStyle}>
            <span>✅</span> {successMsg}
          </div>
        )}

        {/* Auth Forms */}
        <form onSubmit={handleSubmit} style={formStyle}>
          {!isLoginTab && (
            <>
              {/* Role selector */}
              <div className="form-group">
                <label className="form-label">ACCOUNT TYPE</label>
                <div style={roleSwitchStyle}>
                  <button 
                    type="button"
                    onClick={() => setRole('STUDENT')}
                    style={{...roleBtnStyle, background: role === 'STUDENT' ? 'rgba(139, 92, 246, 0.15)' : 'transparent', borderColor: role === 'STUDENT' ? '#8b5cf6' : 'var(--glass-border)'}}
                  >
                    Voter / Student
                  </button>
                  <button 
                    type="button"
                    onClick={() => setRole('ADMIN')}
                    style={{...roleBtnStyle, background: role === 'ADMIN' ? 'rgba(139, 92, 246, 0.15)' : 'transparent', borderColor: role === 'ADMIN' ? '#8b5cf6' : 'var(--glass-border)'}}
                  >
                    Administrator
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div className="form-group">
                <label className="form-label">FULL NAME</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="glass-input" 
                  placeholder="Enter full name"
                  required
                />
              </div>

              {/* Conditional Student ID input */}
              {role === 'STUDENT' && (
                <div className="form-group">
                  <label className="form-label">STUDENT ID / ROLL NO</label>
                  <input 
                    type="text" 
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="glass-input" 
                    placeholder="e.g. STU1001"
                    required
                  />
                </div>
              )}
            </>
          )}

          {/* Email Address */}
          <div className="form-group">
            <label className="form-label">EMAIL ADDRESS</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input" 
              placeholder="e.g. student@college.edu"
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">PASSWORD</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input" 
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={submitBtnStyle}>
            {loading ? 'Processing Securely...' : (isLoginTab ? 'Verify & Sign In' : 'Complete Registration')}
          </button>
        </form>

      </div>
    </div>
  );
};

// UI Styling Specs
const pageWrapperStyle = {
  minHeight: '100vh',
  width: '100vw',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '2rem 1rem',
};

const formContainerStyle = {
  width: '100%',
  maxWidth: '460px',
  backgroundColor: 'rgba(10, 14, 23, 0.75)',
};

const headerStyle = {
  textAlign: 'center',
  marginBottom: '2rem',
};

const logoStyle = {
  fontSize: '3rem',
  display: 'block',
  marginBottom: '0.5rem',
  filter: 'drop-shadow(0 4px 16px rgba(139, 92, 246, 0.45))',
};

const titleStyle = {
  fontSize: '2.2rem',
  fontWeight: 800,
  background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  marginBottom: '0.2rem',
};

const subtitleStyle = {
  fontSize: '0.9rem',
  color: '#9ca3af',
  letterSpacing: '0.05em',
};

const tabsWrapperStyle = {
  display: 'flex',
  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
  marginBottom: '1.5rem',
};

const tabBtnStyle = {
  flex: 1,
  background: 'none',
  border: 'none',
  borderBottom: '2px solid transparent',
  padding: '0.75rem 0',
  fontSize: '0.95rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontFamily: "'Outfit', sans-serif",
};

const roleSwitchStyle = {
  display: 'flex',
  gap: '1rem',
};

const roleBtnStyle = {
  flex: 1,
  border: '1px solid',
  borderRadius: '8px',
  padding: '0.6rem 0',
  fontSize: '0.85rem',
  fontWeight: 600,
  color: '#f3f4f6',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  fontFamily: "'Outfit', sans-serif",
};

const alertErrorStyle = {
  backgroundColor: 'rgba(239, 68, 68, 0.1)',
  color: '#ef4444',
  border: '1px solid rgba(239, 68, 68, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  fontSize: '0.875rem',
  marginBottom: '1.5rem',
  display: 'flex',
  gap: '0.5rem',
  alignItems: 'center',
};

const alertSuccessStyle = {
  backgroundColor: 'rgba(16, 185, 129, 0.1)',
  color: '#10b981',
  border: '1px solid rgba(16, 185, 129, 0.2)',
  borderRadius: '8px',
  padding: '0.75rem 1rem',
  fontSize: '0.875rem',
  marginBottom: '1.5rem',
  display: 'flex',
  gap: '0.5rem',
  alignItems: 'center',
  lineHeight: 1.4,
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
};

const submitBtnStyle = {
  marginTop: '1rem',
};

export default LoginRegister;
