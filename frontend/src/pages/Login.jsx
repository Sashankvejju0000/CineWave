import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, AlertTriangle, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function Login() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [showHelp, setShowHelp] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!email.trim()) {
      newErrors.email = 'Email Address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    const res = await login(email, password);

    if (res.success) {
      if (rememberMe) {
        localStorage.setItem('cinewave_remembered_email', email);
      } else {
        localStorage.removeItem('cinewave_remembered_email');
      }
      navigate('/');
    } else {
      setErrors({ server: res.error });
    }
  };

  React.useEffect(() => {
    const savedEmail = localStorage.getItem('cinewave_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  return (
    <div style={styles.container}>
      <div className="glass-panel" style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Enter your info to sign in</h2>
          <p style={styles.subtitle}>Or get started with a new account.</p>
        </div>

        {errors.server && (
          <div className="toast-alert toast-error" style={{ marginBottom: '1.5rem', alignItems: 'flex-start' }}>
            <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <span style={{ fontWeight: 600, display: 'block', marginBottom: '2px' }}>Sign In Failed</span>
              <span>{errors.server}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Email Address */}
          <div className="form-group">
            <input
              type="email"
              className="form-input"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={styles.inputField}
              required
            />
            {errors.email && <span style={styles.errorSpan}>{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <input
              type="password"
              className="form-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.inputField}
              required
            />
            {errors.password && <span style={styles.errorSpan}>{errors.password}</span>}
          </div>

          {/* Continue Button (Netflix Red) */}
          <button
            type="submit"
            className="btn btn-primary"
            style={styles.continueBtn}
            disabled={loading}
          >
            {loading ? <div className="spinner" /> : <span>Continue</span>}
          </button>

          {/* Remember me */}
          <div style={styles.optionsRow}>
            <div style={styles.checkboxGroup}>
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={styles.checkbox}
              />
              <label htmlFor="remember" style={styles.checkboxLabel}>
                Remember me
              </label>
            </div>
          </div>
        </form>

        {/* Collapsible Get Help Section */}
        <div style={styles.helpContainer}>
          <button 
            type="button" 
            style={styles.helpToggle} 
            onClick={() => setShowHelp(!showHelp)}
          >
            <span>Get Help</span>
            {showHelp ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          
          {showHelp && (
            <div style={styles.helpContent}>
              <p>Common issues:</p>
              <ul>
                <li>Forgot password? Contact an administrator.</li>
                <li>First time logging in? Click Sign Up below to register.</li>
                <li>Your IP logging and session audits are enabled for security.</li>
              </ul>
            </div>
          )}
        </div>



        {/* Footer Link to Signup */}
        <div style={styles.footer}>
          <span style={styles.footerText}>New to CineWave? </span>
          <Link to="/signup" style={styles.footerLink}>
            Sign up now.
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 120px)',
    padding: '2rem 1rem'
  },
  card: {
    maxWidth: '440px',
    width: '100%',
    padding: '3rem 2.5rem'
  },
  header: {
    textAlign: 'left',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '1.9rem',
    fontWeight: 600,
    letterSpacing: '-0.5px',
    marginBottom: '0.4rem',
    color: '#ffffff'
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem'
  },
  inputField: {
    width: '100%',
    padding: '1.05rem 1.25rem',
    borderRadius: '4px',
    background: 'rgba(20, 10, 15, 0.6)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    color: '#ffffff',
    fontSize: '1rem'
  },
  errorSpan: {
    color: 'var(--error)',
    fontSize: '0.8rem',
    marginTop: '4px',
    display: 'block'
  },
  continueBtn: {
    width: '100%',
    padding: '1.05rem',
    fontSize: '1.05rem',
    fontWeight: 600,
    background: 'var(--primary)',
    color: '#ffffff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '0.75rem',
    transition: 'var(--transition-smooth)'
  },
  optionsRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '1.5rem'
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: 'var(--primary)',
    cursor: 'pointer'
  },
  checkboxLabel: {
    color: 'var(--text-muted)',
    fontSize: '0.875rem',
    cursor: 'pointer',
    userSelect: 'none'
  },
  helpContainer: {
    textAlign: 'left',
    marginBottom: '1.5rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '1rem'
  },
  helpToggle: {
    background: 'none',
    border: 'none',
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: 0
  },
  helpContent: {
    marginTop: '0.75rem',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    background: 'rgba(255,255,255,0.02)',
    padding: '0.75rem 1rem',
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.05)',
    lineHeight: '1.4'
  },
  captchaNotice: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textAlign: 'left',
    lineHeight: 1.4,
    marginBottom: '1.5rem'
  },
  footer: {
    textAlign: 'left',
    fontSize: '0.95rem'
  },
  footerText: {
    color: 'var(--text-muted)'
  },
  footerLink: {
    color: '#ffffff',
    fontWeight: 600,
    textDecoration: 'none'
  }
};
