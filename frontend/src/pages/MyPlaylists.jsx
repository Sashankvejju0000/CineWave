import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Play } from 'lucide-react';

export default function MyPlaylists() {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/v1/playlists');
      const data = await res.json();
      if (data.success) {
        setPlaylists(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch playlists:', err);
      setStatus({ type: 'error', text: 'Failed to load playlists' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) {
      setStatus({ type: 'error', text: 'Playlist name is required' });
      return;
    }

    try {
      const res = await fetch('/api/v1/playlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newPlaylistName,
          description: newPlaylistDesc
        })
      });

      const data = await res.json();
      if (data.success) {
        setNewPlaylistName('');
        setNewPlaylistDesc('');
        setShowForm(false);
        setStatus({ type: 'success', text: 'Playlist created successfully' });
        fetchPlaylists();
      } else {
        setStatus({ type: 'error', text: data.error || 'Failed to create playlist' });
      }
    } catch (err) {
      setStatus({ type: 'error', text: 'Error creating playlist' });
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    if (!confirm('Are you sure you want to delete this playlist?')) return;

    try {
      const res = await fetch(`/api/v1/playlists/${playlistId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setStatus({ type: 'success', text: 'Playlist deleted' });
        fetchPlaylists();
      }
    } catch (err) {
      setStatus({ type: 'error', text: 'Failed to delete playlist' });
    }
  };

  const styles = {
    container: {
      padding: '2rem',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '2rem'
    },
    title: {
      fontSize: '2rem',
      fontWeight: 'bold',
      color: 'var(--text-primary)'
    },
    button: {
      padding: '0.5rem 1rem',
      backgroundColor: 'var(--primary)',
      color: 'white',
      border: 'none',
      borderRadius: '0.5rem',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    form: {
      backgroundColor: 'var(--bg-secondary)',
      padding: '1.5rem',
      borderRadius: '0.5rem',
      marginBottom: '2rem'
    },
    formGroup: {
      marginBottom: '1rem'
    },
    input: {
      width: '100%',
      padding: '0.5rem',
      border: '1px solid var(--border)',
      borderRadius: '0.25rem',
      fontSize: '1rem'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
      gap: '1.5rem'
    },
    card: {
      backgroundColor: 'var(--bg-secondary)',
      borderRadius: '0.5rem',
      overflow: 'hidden',
      cursor: 'pointer',
      transition: 'transform 0.2s'
    },
    cardBody: {
      padding: '1rem'
    },
    cardTitle: {
      fontSize: '1.1rem',
      fontWeight: 'bold',
      marginBottom: '0.5rem'
    },
    cardMeta: {
      fontSize: '0.9rem',
      color: 'var(--text-secondary)',
      marginBottom: '1rem'
    },
    cardActions: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '1rem'
    },
    status: {
      padding: '0.75rem',
      borderRadius: '0.25rem',
      marginBottom: '1rem',
      textAlign: 'center'
    }
  };

  if (loading) {
    return <div style={styles.container}><p>Loading playlists...</p></div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Playlists</h1>
        <button style={styles.button} onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          New Playlist
        </button>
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

      {showForm && (
        <form style={styles.form} onSubmit={handleCreatePlaylist}>
          <div style={styles.formGroup}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Playlist Name</label>
            <input
              style={styles.input}
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Enter playlist name"
            />
          </div>
          <div style={styles.formGroup}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Description (Optional)</label>
            <textarea
              style={{ ...styles.input, minHeight: '100px' }}
              value={newPlaylistDesc}
              onChange={(e) => setNewPlaylistDesc(e.target.value)}
              placeholder="Enter playlist description"
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button style={styles.button} type="submit">Create</button>
            <button
              style={{ ...styles.button, backgroundColor: '#666' }}
              type="button"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {playlists.length === 0 ? (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          No playlists yet. Create one to get started!
        </p>
      ) : (
        <div style={styles.grid}>
          {playlists.map((playlist) => (
            <div key={playlist.id} style={styles.card}>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{playlist.name}</h3>
                <p style={styles.cardMeta}>{playlist.video_count || 0} videos</p>
                {playlist.description && (
                  <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>{playlist.description}</p>
                )}
                <div style={styles.cardActions}>
                  <button
                    style={{ ...styles.button, flex: 1, fontSize: '0.9rem' }}
                    onClick={() => window.location.href = `/playlist/${playlist.id}`}
                  >
                    <Play size={16} /> View
                  </button>
                  <button
                    style={{ ...styles.button, backgroundColor: '#dc2626' }}
                    onClick={() => handleDeletePlaylist(playlist.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
