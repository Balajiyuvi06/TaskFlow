import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

function Profile() {
  const { user, logout } = useAuth();
  const navigate          = useNavigate();
  const [sidebarOpen, setSidebar] = useState(false);

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebar(false)} />
      )}

      <Navbar isOpen={sidebarOpen} onClose={() => setSidebar(false)} />

      <main className="main-content">
        {/* Topbar */}
        <div className="topbar">
          <div className="topbar-left">
            <button className="menu-btn" onClick={() => setSidebar((o) => !o)}>
              <i className="ti ti-menu-2" />
            </button>
            <h1>Profile</h1>
          </div>
        </div>

        {/* Content */}
        <div className="page-content">
          <div className="profile-card">
            <div className="profile-avatar">{initials}</div>
            <h2 className="profile-name">{user?.name}</h2>
            <p className="profile-email">{user?.email}</p>

            <div className="profile-info">
              <div className="info-row">
                <span className="info-label">
                  <i className="ti ti-user" /> Name
                </span>
                <span>{user?.name}</span>
              </div>
              <div className="info-row">
                <span className="info-label">
                  <i className="ti ti-mail" /> Email
                </span>
                <span>{user?.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label">
                  <i className="ti ti-shield-lock" /> Role
                </span>
                <span>{user?.role || 'User'}</span>
              </div>
            </div>

            <button className="btn btn-danger" onClick={handleLogout}>
              <i className="ti ti-logout" />
              Sign out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;
