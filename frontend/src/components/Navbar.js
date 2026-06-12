import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './Navbar.css';

const NAV_ITEMS = [
  { path: '/dashboard', icon: 'ti-layout-dashboard', label: 'Dashboard' },
  { path: '/profile',   icon: 'ti-user-circle',      label: 'Profile'   },
];

function Navbar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { connected } = useSocket();

  const handleNav = (path) => {
    navigate(path);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <i className="ti ti-checklist" />
        </div>
        <span>TaskFlow</span>
      </div>

      {/* Nav links */}
      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <div
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => handleNav(item.path)}
          >
            <i className={`ti ${item.icon}`} />
            {item.label}
          </div>
        ))}
      </nav>

      {/* Socket status */}
      <div className="socket-status">
        <span className={`socket-dot ${connected ? 'on' : 'off'}`} />
        <span className={connected ? 'text-success' : 'text-muted'}>
          {connected ? 'Live updates on' : 'Connecting...'}
        </span>
      </div>

      {/* User pill */}
      <div className="sidebar-bottom">
        <div className="user-pill">
          <div className="avatar">{initials}</div>
          <span className="user-name">{user?.name?.split(' ')[0]}</span>
          <button className="logout-btn" onClick={handleLogout} title="Sign out">
            <i className="ti ti-logout" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Navbar;
