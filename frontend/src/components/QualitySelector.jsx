import React, { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';

export default function QualitySelector({ onQualityChange }) {
  const [selectedQuality, setSelectedQuality] = useState('1080p');
  const [qualityOptions, setQualityOptions] = useState([]);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    fetchQualityOptions();
  }, []);

  const fetchQualityOptions = async () => {
    try {
      const res = await fetch('/api/v1/preferences/options/quality');
      const data = await res.json();
      if (data.success) {
        setQualityOptions(data.options || []);
      }
    } catch (err) {
      console.error('Failed to fetch quality options:', err);
    }
  };

  const handleQualityChange = (quality) => {
    setSelectedQuality(quality);
    setShowMenu(false);
    if (onQualityChange) {
      onQualityChange(quality);
    }
  };

  const styles = {
    container: {
      position: 'relative',
      display: 'inline-block'
    },
    button: {
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      color: 'white',
      border: 'none',
      padding: '0.5rem 1rem',
      borderRadius: '0.25rem',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.9rem',
      hover: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)'
      }
    },
    menu: {
      position: 'absolute',
      top: '100%',
      right: '0',
      backgroundColor: 'rgba(0, 0, 0, 0.95)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '0.25rem',
      marginTop: '0.5rem',
      minWidth: '150px',
      zIndex: 1000
    },
    menuItem: {
      padding: '0.75rem 1rem',
      color: 'white',
      cursor: 'pointer',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      transition: 'background-color 0.2s'
    },
    menuItemHover: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)'
    },
    menuItemActive: {
      backgroundColor: 'rgba(16, 185, 129, 0.3)',
      color: '#10b981'
    },
    bitrate: {
      fontSize: '0.8rem',
      color: 'rgba(255, 255, 255, 0.6)',
      marginLeft: '0.5rem'
    },
    checkmark: {
      color: '#10b981',
      fontWeight: 'bold'
    }
  };

  return (
    <div style={styles.container}>
      <button
        style={styles.button}
        onClick={() => setShowMenu(!showMenu)}
        onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(0, 0, 0, 0.9)'}
        onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(0, 0, 0, 0.7)'}
      >
        <Settings size={18} />
        <span>{selectedQuality}</span>
      </button>

      {showMenu && (
        <div style={styles.menu}>
          <div style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', color: 'rgba(255, 255, 255, 0.6)' }}>
            Video Quality
          </div>
          {qualityOptions.map((option) => (
            <div
              key={option.value}
              style={{
                ...styles.menuItem,
                ...(selectedQuality === option.value ? styles.menuItemActive : {}),
              }}
              onMouseEnter={(e) => {
                if (selectedQuality !== option.value) {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedQuality !== option.value) {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
              onClick={() => handleQualityChange(option.value)}
            >
              <div>
                <span>{option.label}</span>
                <span style={styles.bitrate}>({option.bitrate})</span>
              </div>
              {selectedQuality === option.value && <span style={styles.checkmark}>✓</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
