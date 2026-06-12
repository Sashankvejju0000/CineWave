import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { Camera, Settings, ArrowLeft, Save, X, Eye, Users, RefreshCw } from 'lucide-react';

export default function Profile() {
  const { user, updateLocalUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Form states
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  
  // Profile stats states
  const [stats, setStats] = useState({ subscriber_count: 0, view_count: 0 });
  
  // Status states
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Load profile stats and user data on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    setFullName(user.full_name || '');
    setBio(user.bio || '');
    setAvatarUrl(user.profile_image_url || '');

    async function loadStats() {
      try {
        const res = await authService.getProfileStats(user.id);
        if (res && res.profile) {
          setStats(res.profile);
        }
      } catch (err) {
        console.warn('Failed to load profile statistics.');
      }
    }
    loadStats();
  }, [user, navigate]);

  // Handle avatar upload click
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  // Upload file handler
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Fast check: max 5MB
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Avatar file size must be less than 5MB.' });
      return;
    }

    setUploading(true);
    setFeedback({ type: 'info', text: 'Uploading and optimizing avatar...' });

    try {
      const res = await authService.uploadAvatar(user.id, file);
      if (res.error) {
        setFeedback({ type: 'error', text: res.error });
      } else {
        const finalUrl = res.profile_image_url;
        setAvatarUrl(finalUrl);
        updateLocalUser({ profile_image_url: finalUrl });
        setFeedback({ type: 'success', text: 'Avatar uploaded and optimized successfully!' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error uploading image.' });
    } finally {
      setUploading(false);
    }
  };

  // Form submission: save name and bio
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    if (bio.length > 160) {
      setFeedback({ type: 'error', text: 'Bio cannot exceed 160 characters.' });
      setLoading(false);
      return;
    }

    try {
      const res = await authService.updateProfile(user.id, {
        full_name: fullName,
        bio: bio
      });

      if (res.error) {
        setFeedback({ type: 'error', text: res.error });
      } else {
        // Update local session details
        updateLocalUser({
          full_name: res.user.full_name,
          bio: res.user.bio
        });
        setFeedback({ type: 'success', text: 'Profile changes saved successfully!' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error saving profile edits.' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary" style={styles.backBtn}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={20} color="var(--primary)" />
          <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>Settings</span>
        </div>
      </div>

      <div style={styles.layout}>
        {/* Left Side: Avatar Card and metrics */}
        <div className="glass-panel" style={styles.sidebar}>
          <div style={styles.avatarContainer}>
            <div style={styles.avatarWrapper} onClick={triggerFileInput}>
              {avatarUrl ? (
                <img 
                  src={avatarUrl.startsWith('http') ? avatarUrl : `http://localhost:5000${avatarUrl}`} 
                  alt={user.username} 
                  style={styles.avatarImg}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div style={{
                ...styles.avatarFallback,
                display: avatarUrl ? 'none' : 'flex'
              }}>
                {user.username.substring(0, 2).toUpperCase()}
              </div>

              {/* Upload overlay */}
              <div style={styles.avatarOverlay}>
                <Camera size={20} color="#fff" />
                <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '4px' }}>Upload</span>
              </div>
            </div>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
            
            <div style={styles.usernameTag}>@{user.username}</div>
            <div style={styles.roleBadge}>{user.role.toUpperCase()}</div>
          </div>

          <hr style={styles.divider} />

          {/* Metrics Panel */}
          <div style={styles.metricsContainer}>
            <h4 style={styles.metricsTitle}>Channel Metrics</h4>
            <div style={styles.metricsGrid}>
              <div style={styles.metricCard}>
                <Users size={18} color="var(--primary)" />
                <div style={styles.metricVal}>{stats.subscriber_count.toLocaleString()}</div>
                <div style={styles.metricLabel}>Subscribers</div>
              </div>
              <div style={styles.metricCard}>
                <Eye size={18} color="var(--accent)" />
                <div style={styles.metricVal}>{Number(stats.view_count).toLocaleString()}</div>
                <div style={styles.metricLabel}>Views</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form Inputs */}
        <div className="glass-panel" style={styles.formCard}>
          <h3 style={styles.formTitle}>Edit Profile Info</h3>
          
          {feedback && (
            <div className={`toast-alert toast-${feedback.type}`} style={{ marginBottom: '1.5rem' }}>
              {uploading && <RefreshCw size={16} className="spinner" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            {/* Email (Read Only) */}
            <div className="form-group">
              <label className="form-label">Email Address (Read-only)</label>
              <input
                type="email"
                className="form-input"
                value={user.email}
                disabled
                style={styles.disabledInput}
              />
              <span style={styles.inputHelper}>Your email address is verified and cannot be changed.</span>
            </div>

            {/* Bio */}
            <div className="form-group" style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Bio</label>
                <span style={bio.length > 160 ? styles.bioLimitExceeded : styles.bioLimit}>
                  ▲ {160 - bio.length} characters remaining
                </span>
              </div>
              <textarea
                className="form-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something about yourself..."
                rows={4}
                style={styles.textarea}
              />
            </div>

            {/* Buttons Row */}
            <div style={styles.btnRow}>
              <button type="submit" className="btn btn-primary" disabled={loading || uploading}>
                {loading ? <div className="spinner" /> : (
                  <>
                    <Save size={16} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => {
                  setFullName(user.full_name || '');
                  setBio(user.bio || '');
                  setFeedback(null);
                }}
                disabled={loading || uploading}
              >
                <X size={16} />
                <span>Cancel</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1000px',
    width: '100%',
    margin: '0 auto',
    padding: '2rem 1rem'
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem'
  },
  backBtn: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem'
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: '2rem',
    alignItems: 'start'
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2rem'
  },
  avatarContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '1rem'
  },
  avatarWrapper: {
    position: 'relative',
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    cursor: 'pointer',
    overflow: 'hidden',
    border: '3px solid var(--primary)',
    boxShadow: '0 0 20px rgba(99, 102, 241, 0.25)'
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
    color: '#ffffff',
    fontSize: '2.5rem',
    fontWeight: 700,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
    transition: 'var(--transition-smooth)'
  },
  // We simulate hover overlay via css but inside styled objects we use container hover trigger in general css, 
  // or simply keep overlay with hover triggers:
  // To avoid complex react states, we can set hover rules in a style block or let it show partially:
  // We can let the overlay show on hover naturally using CSS, we can inject a class for it!
  // Yes, let's write a small index.css addition for it: `.avatarWrapper:hover .avatarOverlay { opacity: 1; }`
  usernameTag: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginTop: '1rem'
  },
  roleBadge: {
    fontSize: '0.75rem',
    fontWeight: 700,
    background: 'rgba(99, 102, 241, 0.15)',
    color: 'var(--primary)',
    padding: '4px 10px',
    borderRadius: '6px',
    marginTop: '0.5rem'
  },
  divider: {
    width: '100%',
    border: 'none',
    borderBottom: '1px solid var(--border-color)',
    margin: '1.5rem 0'
  },
  metricsContainer: {
    width: '100%',
    textAlign: 'center'
  },
  metricsTitle: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: '1rem',
    textAlign: 'left'
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem'
  },
  metricCard: {
    background: 'rgba(0, 0, 0, 0.2)',
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  metricVal: {
    fontSize: '1.2rem',
    fontWeight: 700,
    marginTop: '0.25rem',
    color: 'var(--text-primary)'
  },
  metricLabel: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    marginTop: '2px'
  },
  formCard: {
    padding: '2.5rem'
  },
  formTitle: {
    fontSize: '1.4rem',
    fontWeight: 700,
    marginBottom: '1.5rem'
  },
  disabledInput: {
    background: 'rgba(255, 255, 255, 0.03)',
    color: 'var(--text-muted)',
    borderColor: 'rgba(255, 255, 255, 0.03)',
    cursor: 'not-allowed'
  },
  inputHelper: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '4px',
    display: 'block'
  },
  textarea: {
    resize: 'none',
    lineHeight: 1.5
  },
  bioLimit: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  bioLimitExceeded: {
    fontSize: '0.75rem',
    color: 'var(--error)',
    fontWeight: 600
  },
  btnRow: {
    display: 'flex',
    gap: '1rem'
  }
};
