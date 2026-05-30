import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-lockup">
          <span className="brand-mark">CV</span>
          <div>
            <strong>CampusVote</strong>
            <small>College Election Platform</small>
          </div>
        </div>

        <div className="nav-profile">
          <div>
            <span>{user.fullName}</span>
            <small>{user.role}</small>
          </div>
          <button onClick={logout} className="btn-secondary compact">Sign Out</button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
