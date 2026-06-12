import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Video, ShieldAlert, Search, Bell, Settings as SettingsIcon, List } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notificationCount, setNotificationCount] = useState(0);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Generate initials for avatar fallback
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.navContainer}>
        {/* Brand Logo */}
        <Link to="/" style={styles.logoLink}>
          <div style={styles.logoContainer}>
            <div style={styles.logoIcon}>
              <Video size={20} color="var(--primary)" />
            </div>
            <span className="gradient-text" style={styles.logoText}>CineWave</span>
          </div>
        </Link>

        {/* Navigation Items */}
        <div style={styles.navItems}>
          {user ? (
            <>
              {/* Search Shortcut */}
              <Link to="/search" style={styles.navLink} title="Search Videos">
                <Search size={20} color="white" />
              </Link>

              {/* Creator Dashboard Shortcut */}
              {(user.role === 'creator' || user.role === 'admin') && (
                <Link to="/upload" style={styles.navLink}>
                  Creator Studio
                </Link>
              )}

              {/* My Library Link */}
              <Link to="/library" style={styles.navLink}>
                My Library
              
              {/* Playlists Link */}
              <Link to="/playlists" style={styles.navLink} title="My Playlists">
                <List size={20} color="white" />
              </Link>
              
              {/* Notifications */}
              <div style={styles.notificationContainer}>
                <Link to="/notifications" style={styles.navLink} title="Notifications">
                  <Bell size={20} color="white" />
                  {notificationCount > 0 && (
                    <span style={styles.notificationBadge}>{notificationCount}</span>
                  )}
                </Link>
              </div>
              
              {/* Settings Link */}
              <Link to="/settings" style={styles.navLink} title="Settings">
                <SettingsIcon size={20} color="white" />
              </Link>
              </Link>

              {/* Admin Portal Shortcut */}
              {user.role === 'admin' && (
                <Link to="/admin" style={styles.navLink} title="Admin Portal">
                  <ShieldAlert size={18} color="var(--primary)" style={{ marginRight: 4 }} />
                  Admin
                </Link>
              )}

              {/* User Identity Info */}
              <div style={styles.userMenu}>
                <Link to="/profile" style={styles.profileLink} title="View Profile">
                  {user.profile_image_url ? (
                    <img 
                      src={user.profile_image_url.startsWith('http') ? user.profile_image_url : `http://localhost:5000${user.profile_image_url}`} 
                      alt={user.full_name || user.username} 
                      style={styles.avatarImg}
                      onError={(e) => {
                        // If local server static serve has issues, fallback to initials style
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div style={{
                    ...styles.avatarFallback,
                    display: user.profile_image_url ? 'none' : 'flex'
                  }}>
                    {getInitials(user.full_name || user.username)}
                  </div>
                  
                  <div style={styles.userDetails}>
                    <span style={styles.userName}>{user.full_name || user.username}</span>
                    <span style={styles.userRoleBadge(user.role)}>{user.role.toUpperCase()}</span>
                  </div>
                </Link>

                {/* Logout Button */}
                <button onClick={handleLogout} className="btn btn-secondary" style={styles.logoutBtn}>
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div style={styles.authButtons}>
              <Link to="/login" style={styles.navLink}>
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: 'rgba(18, 14, 36, 0.8)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid rgba(212, 175, 55, 0.12)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    height: '70px',
    display: 'flex',
    alignItems: 'center'
  },
  navContainer: {
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    padding: '0 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logoLink: {
    textDecoration: 'none'
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem'
  },
  logoIcon: {
    background: 'rgba(212, 175, 55, 0.08)',
    borderRadius: '8px',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(212, 175, 55, 0.2)'
  },
  logoText: {
    fontSize: '1.4rem',
    fontWeight: 700,
    letterSpacing: '-0.5px'
  },
  navItems: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem'
  },
  navLink: {
    color: 'var(--text-secondary)',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: 500,
    transition: 'var(--transition-smooth)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center'
  },
  userMenu: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem'
  },
  profileLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    textDecoration: 'none',
    color: 'inherit'
  },
  avatarImg: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid var(--primary)'
  },
  avatarFallback: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
    color: '#ffffff',
    fontSize: '0.95rem',
    fontWeight: 600,
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(255, 255, 255, 0.2)'
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column'
  },
  userName: {
    fontSize: '0.9rem',
    fontWeight: 500,
    color: 'var(--text-primary)'
  },
  userRoleBadge: (role) => {
    let background = 'rgba(255, 255, 255, 0.08)';
    let color = 'var(--text-secondary)';
    
    if (role === 'admin') {
      background = 'rgba(212, 175, 55, 0.15)';
      color = 'var(--primary)';
    } else if (role === 'creator') {
      background = 'rgba(155, 81, 224, 0.18)';
      color = '#d8b4fe';
    }
    
    return {
      fontSize: '0.7rem',
      fontWeight: 700,
      background,
      color,
      padding: '2px 6px',
      borderRadius: '4px',
      marginTop: '2px',
      alignSelf: 'flex-start'
    };
  },
  logoutBtn: {
    padding: '0.4rem 0.8rem',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem'
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  notificationContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  notificationBadge: {
    position: 'absolute',
    top: '-6px',
    right: '-8px',
    backgroundColor: '#dc2626',
    color: 'white',
    borderRadius: '50%',
    width: '18px',
    height: '18px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
    fontWeight: 'bold',
    border: '2px solid var(--bg-primary)'
  }
};
