import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2 } from 'lucide-react';

export default function Signup() {
  const { signup, loading } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('user');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Registration success states
  const [registered, setRegistered] = useState(false);
  const [verifyToken, setVerifyToken] = useState('');

  // Password strength checker logic
  const checkPasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: 'None', color: 'var(--text-muted)' };
    
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[!@#$%^&*(),.?":{}|<>\-_=+]/.test(pass)) score++;

    switch (score) {
      case 0:
      case 1:
        return { score, text: 'Weak', color: '#f43f5e', bar: '██░░░░░░░░' };
      case 2:
        return { score, text: 'Fair', color: '#f59e0b', bar: '█████░░░░░' };
      case 3:
        return { score, text: 'Good', color: '#10b981', bar: '███████░░░' };
      case 4:
        return { score, text: 'Strong', color: 'var(--primary)', bar: '██████████' };
      default:
        return { score: 0, text: 'None', color: 'var(--text-muted)' };
    }
  };

  const strength = checkPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!fullName.trim()) newErrors.fullName = 'Full Name is required.';
    if (!email.trim()) {
      newErrors.email = 'Email Address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (strength.score < 4) {
      newErrors.password = 'Password must meet all strength criteria.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the Terms & Privacy policy.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    const res = await signup({ email, password, full_name: fullName, role });
    
    if (res.success) {
      setRegistered(true);
      if (res.verificationToken) {
        setVerifyToken(res.verificationToken);
      }
    } else {
      setErrors({ server: res.error });
    }
  };

  if (registered) {
    return (
      <div style={styles.container}>
        <div className="glass-panel" style={styles.successPanel}>
          <div style={styles.successIcon}>
            <CheckCircle2 size={48} color="var(--success)" />
          </div>
          <h2 style={styles.successTitle}>Registration Successful!</h2>
          <p style={styles.successText}>
            We have created your CineWave account in a pending state. We sent a verification email to:
          </p>
          <div style={styles.emailBadge}>{email}</div>
          <p style={styles.successTextSub}>
            Please check your inbox and click the verification link to activate your account.
          </p>

          {verifyToken && (
            <div style={styles.devAlert}>
              <div style={styles.devAlertTitle}>🛠️ Developer Test Assist</div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                Since you are in development mode, we intercepted the verification link:
              </p>
              <Link 
                to={`/verify-email?token=${verifyToken}`} 
                style={styles.devLink}
              >
                Click here to verify email instantly
              </Link>
            </div>
          )}

          <div style={{ marginTop: '2rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ width: '100%' }}>
              Proceed to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div className="glass-panel" style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Create a new account</h2>
          <p style={styles.subtitle}>Join CineWave video streaming platform</p>
        </div>

        {errors.server && (
          <div className="toast-alert toast-error" style={{ marginBottom: '1.5rem' }}>
            <span>{errors.server}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="form-group">
            <input
              type="text"
              className="form-input"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={styles.inputField}
              required
            />
            {errors.fullName && <span style={styles.errorSpan}>{errors.fullName}</span>}
          </div>

          {/* Email */}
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
          <div className="form-group" style={{ marginBottom: '1rem' }}>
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

            {/* Password Strength Indicator */}
            {password && (
              <div style={styles.strengthContainer}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Strength:</span>
                  <span style={{ color: strength.color, fontWeight: 600 }}>
                    {strength.bar} {strength.text}
                  </span>
                </div>
                <div style={styles.criteriaGrid}>
                  <span style={password.length >= 8 ? styles.criteriaMet : styles.criteriaUnmet}>✓ Min 8 characters</span>
                  <span style={/[A-Z]/.test(password) ? styles.criteriaMet : styles.criteriaUnmet}>✓ Uppercase letter</span>
                  <span style={/[0-9]/.test(password) ? styles.criteriaMet : styles.criteriaUnmet}>✓ Number</span>
                  <span style={/[!@#$%^&*(),.?":{}|<>\-_=+]/.test(password) ? styles.criteriaMet : styles.criteriaUnmet}>✓ Special char</span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <input
              type="password"
              className="form-input"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={styles.inputField}
              required
            />
            {errors.confirmPassword && <span style={styles.errorSpan}>{errors.confirmPassword}</span>}
          </div>

          {/* Role Selection */}
          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
              Account Type
            </label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="role"
                  value="user"
                  checked={role === 'user'}
                  onChange={(e) => setRole(e.target.value)}
                  style={styles.radioInput}
                />
                <span style={role === 'user' ? styles.radioTextSelected : styles.radioText}>Viewer</span>
              </label>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="role"
                  value="creator"
                  checked={role === 'creator'}
                  onChange={(e) => setRole(e.target.value)}
                  style={styles.radioInput}
                />
                <span style={role === 'creator' ? styles.radioTextSelected : styles.radioText}>Creator</span>
              </label>
            </div>
          </div>

          {/* Terms Checkbox */}
          <div style={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="terms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              style={styles.checkbox}
            />
            <label htmlFor="terms" style={styles.checkboxLabel}>
              I agree to the <span style={styles.highlightText}>Terms of Service</span> & <span style={styles.highlightText}>Privacy Policy</span>
            </label>
          </div>
          {errors.agreeTerms && <span style={{ ...styles.errorSpan, display: 'block', marginTop: '-0.5rem', marginBottom: '1rem' }}>{errors.agreeTerms}</span>}

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary"
            style={styles.continueBtn}
            disabled={loading}
          >
            {loading ? <div className="spinner" /> : <span>Continue</span>}
          </button>
        </form>



        <div style={styles.footer}>
          <span style={styles.footerText}>Already have an account? </span>
          <Link to="/login" style={styles.footerLink}>
            Sign in now.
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
  successPanel: {
    maxWidth: '440px',
    width: '100%',
    textAlign: 'center'
  },
  successIcon: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '1.5rem'
  },
  successTitle: {
    fontSize: '1.5rem',
    fontWeight: 600,
    marginBottom: '1rem'
  },
  successText: {
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
    marginBottom: '1.5rem'
  },
  emailBadge: {
    background: 'rgba(229, 9, 20, 0.1)',
    color: 'var(--primary)',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
    fontWeight: 600,
    display: 'inline-block',
    marginBottom: '1.5rem',
    border: '1px solid rgba(229, 9, 20, 0.2)'
  },
  successTextSub: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5
  },
  devAlert: {
    background: 'rgba(212, 175, 55, 0.08)',
    border: '1px dashed var(--accent)',
    borderRadius: '8px',
    padding: '1rem',
    marginTop: '1.5rem',
    textAlign: 'left'
  },
  devAlertTitle: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--accent)',
    marginBottom: '0.25rem'
  },
  devLink: {
    color: '#ffffff',
    fontWeight: 600,
    fontSize: '0.85rem',
    textDecoration: 'underline',
    display: 'inline-block',
    padding: '4px 8px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px'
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
    marginBottom: '1.5rem',
    transition: 'var(--transition-smooth)'
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.5rem'
  },
  checkbox: {
    width: '16px',
    height: '16px',
    accentColor: 'var(--primary)',
    cursor: 'pointer'
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    background: 'rgba(20, 10, 15, 0.6)',
    padding: '0.75rem 1rem',
    borderRadius: '4px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    flex: 1
  },
  radioInput: {
    accentColor: 'var(--primary)',
    width: '16px',
    height: '16px'
  },
  radioText: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem',
    transition: 'color 0.2s'
  },
  radioTextSelected: {
    color: '#ffffff',
    fontSize: '0.95rem',
    fontWeight: 500,
    transition: 'color 0.2s'
  },
  checkboxLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    userSelect: 'none'
  },
  highlightText: {
    color: 'var(--text-secondary)',
    fontWeight: 500,
    textDecoration: 'underline'
  },
  strengthContainer: {
    background: 'rgba(0, 0, 0, 0.2)',
    padding: '0.75rem',
    borderRadius: '8px',
    marginTop: '0.5rem',
    border: '1px solid var(--border-color)'
  },
  criteriaGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '4px',
    marginTop: '6px'
  },
  criteriaMet: {
    fontSize: '0.75rem',
    color: 'var(--success)'
  },
  criteriaUnmet: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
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
