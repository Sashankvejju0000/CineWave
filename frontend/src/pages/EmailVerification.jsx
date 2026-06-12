import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { CheckCircle2, XCircle, Loader2, KeyRound } from 'lucide-react';

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function verify() {
      if (!token) {
        setStatus('error');
        setMessage('Missing email verification token.');
        setLoading(false);
        return;
      }

      try {
        const res = await authService.verifyEmail(token);
        if (res.error) {
          setStatus('error');
          setMessage(res.error);
        } else {
          setStatus('success');
          setMessage(res.message || 'Your email has been verified successfully.');
        }
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'An error occurred during verification.');
      } finally {
        setLoading(false);
      }
    }
    verify();
  }, [token]);

  return (
    <div style={styles.container}>
      <div className="glass-panel" style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoBadge}>
            <KeyRound size={28} color="var(--accent)" />
          </div>
          <h2 style={styles.title}>Account Verification</h2>
          <p style={styles.subtitle}>CineWave Email Verification</p>
        </div>

        {loading ? (
          <div style={styles.stateWrapper}>
            <Loader2 size={36} className="spinner" style={{ color: 'var(--accent)' }} />
            <p style={styles.stateText}>Verifying your email token, please wait...</p>
          </div>
        ) : status === 'success' ? (
          <div style={styles.stateWrapper}>
            <CheckCircle2 size={42} color="var(--success)" style={{ marginBottom: '1rem' }} />
            <p style={styles.stateText}>{message}</p>
            <p style={styles.subtext}>Your account is now fully active. You can close this tab or log in now.</p>
            <div style={{ marginTop: '2rem', width: '100%' }}>
              <Link to="/login" className="btn btn-primary" style={{ width: '100%', fontWeight: 600 }}>
                Proceed to Sign In
              </Link>
            </div>
          </div>
        ) : (
          <div style={styles.stateWrapper}>
            <XCircle size={42} color="var(--error)" style={{ marginBottom: '1rem' }} />
            <p style={{ ...styles.stateText, color: '#fca5a5' }}>Verification Failed</p>
            <p style={styles.subtext}>{message}</p>
            <div style={{ marginTop: '2rem', width: '100%' }}>
              <Link to="/signup" className="btn btn-secondary" style={{ width: '100%' }}>
                Register Again
              </Link>
            </div>
          </div>
        )}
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
    textAlign: 'center'
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem'
  },
  logoBadge: {
    width: '56px',
    height: '56px',
    borderRadius: '14px',
    background: 'rgba(6, 182, 212, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1rem auto',
    border: '1px solid rgba(6, 182, 212, 0.2)'
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 700,
    marginBottom: '0.25rem'
  },
  subtitle: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem'
  },
  stateWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '1rem 0'
  },
  stateText: {
    fontSize: '1.05rem',
    fontWeight: 500,
    marginTop: '1rem',
    lineHeight: 1.4
  },
  subtext: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginTop: '0.5rem',
    maxWidth: '300px',
    lineHeight: 1.4
  }
};
