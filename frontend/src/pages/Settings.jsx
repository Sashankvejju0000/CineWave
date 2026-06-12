import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Volume2 } from 'lucide-react';

export default function Settings() {
  const [preferences, setPreferences] = useState(null);
  const [qualityOptions, setQualityOptions] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prefRes, qualRes, langRes] = await Promise.all([
        fetch('/api/v1/preferences'),
        fetch('/api/v1/preferences/options/quality'),
        fetch('/api/v1/preferences/options/languages')
      ]);

      const prefData = await prefRes.json();
      const qualData = await qualRes.json();
      const langData = await langRes.json();

      if (prefData.success) setPreferences(prefData.preferences);
      if (qualData.success) setQualityOptions(qualData.options || []);
      if (langData.success) setLanguages(langData.languages || []);
    } catch (err) {
      console.error('Failed to load preferences:', err);
      setStatus({ type: 'error', text: 'Failed to load settings' });
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async (updatedFields) => {
    try {
      const res = await fetch('/api/v1/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields)
      });

      const data = await res.json();
      if (data.success) {
        setPreferences(data.preferences);
        setStatus({ type: 'success', text: 'Settings saved successfully' });
      } else {
        setStatus({ type: 'error', text: 'Failed to save settings' });
      }
    } catch (err) {
      setStatus({ type: 'error', text: 'Error saving settings' });
    }
  };

  const styles = {
    container: {
      padding: '2rem',
      maxWidth: '600px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      marginBottom: '2rem'
    },
    title: {
      fontSize: '2rem',
      fontWeight: 'bold'
    },
    section: {
      backgroundColor: 'var(--bg-secondary)',
      padding: '1.5rem',
      borderRadius: '0.5rem',
      marginBottom: '1.5rem'
    },
    sectionTitle: {
      fontSize: '1.2rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
      borderBottom: '1px solid var(--border)',
      paddingBottom: '0.5rem'
    },
    settingGroup: {
      marginBottom: '1.5rem'
    },
    label: {
      display: 'block',
      marginBottom: '0.5rem',
      fontWeight: '500'
    },
    select: {
      width: '100%',
      padding: '0.5rem',
      border: '1px solid var(--border)',
      borderRadius: '0.25rem',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      cursor: 'pointer'
    },
    toggleContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    toggle: {
      width: '50px',
      height: '24px',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      transition: 'background-color 0.3s'
    },
    button: {
      padding: '0.75rem 1.5rem',
      backgroundColor: 'var(--primary)',
      color: 'white',
      border: 'none',
      borderRadius: '0.25rem',
      cursor: 'pointer',
      fontSize: '1rem'
    },
    status: {
      padding: '1rem',
      borderRadius: '0.25rem',
      marginBottom: '1rem',
      textAlign: 'center'
    }
  };

  if (loading) {
    return <div style={styles.container}><p>Loading settings...</p></div>;
  }

  if (!preferences) {
    return <div style={styles.container}><p>Failed to load preferences</p></div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <SettingsIcon size={32} />
        <h1 style={styles.title}>Settings</h1>
      </div>

      {status && (
        <div style={{
          ...styles.status,
          backgroundColor: status.type === 'error' ? '#dc2626' : '#16a34a',
          color: 'white'
        }}>
          {status.text}
        </div>
      )}

      {/* Playback Settings */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Playback</h2>

        <div style={styles.settingGroup}>
          <label style={styles.label}>Video Quality</label>
          <select
            style={styles.select}
            value={preferences.quality_preference || '1080p'}
            onChange={(e) => handleSavePreferences({ quality_preference: e.target.value })}
          >
            {qualityOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Higher quality requires better internet connection
          </p>
        </div>

        <div style={styles.settingGroup}>
          <div style={styles.toggleContainer}>
            <label style={styles.label}>Autoplay Next Video</label>
            <button
              style={{
                ...styles.toggle,
                backgroundColor: preferences.autoplay_enabled ? '#10b981' : '#666'
              }}
              onClick={() => handleSavePreferences({ autoplay_enabled: !preferences.autoplay_enabled })}
            />
          </div>
        </div>
      </div>

      {/* Subtitle Settings */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Subtitles & Accessibility</h2>

        <div style={styles.settingGroup}>
          <div style={styles.toggleContainer}>
            <label style={styles.label}>Enable Subtitles</label>
            <button
              style={{
                ...styles.toggle,
                backgroundColor: preferences.subtitles_enabled ? '#10b981' : '#666'
              }}
              onClick={() => handleSavePreferences({ subtitles_enabled: !preferences.subtitles_enabled })}
            />
          </div>
        </div>

        {preferences.subtitles_enabled && (
          <div style={styles.settingGroup}>
            <label style={styles.label}>Subtitle Language</label>
            <select
              style={styles.select}
              value={preferences.subtitle_language || 'en'}
              onChange={(e) => handleSavePreferences({ subtitle_language: e.target.value })}
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Content & Language */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Content & Language</h2>

        <div style={styles.settingGroup}>
          <label style={styles.label}>Content Language</label>
          <select
            style={styles.select}
            value={preferences.content_language || 'en'}
            onChange={(e) => handleSavePreferences({ content_language: e.target.value })}
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.settingGroup}>
          <div style={styles.toggleContainer}>
            <label style={styles.label}>Mature Content Filter</label>
            <button
              style={{
                ...styles.toggle,
                backgroundColor: preferences.mature_content_filter ? '#10b981' : '#666'
              }}
              onClick={() => handleSavePreferences({ mature_content_filter: !preferences.mature_content_filter })}
            />
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Notifications</h2>

        <div style={styles.settingGroup}>
          <div style={styles.toggleContainer}>
            <label style={styles.label}>Email Notifications</label>
            <button
              style={{
                ...styles.toggle,
                backgroundColor: preferences.notification_emails ? '#10b981' : '#666'
              }}
              onClick={() => handleSavePreferences({ notification_emails: !preferences.notification_emails })}
            />
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Receive email about new uploads, comments, and messages
          </p>
        </div>
      </div>
    </div>
  );
}
