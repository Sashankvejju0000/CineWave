import React, { useState, useEffect } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SaveButton({ videoId }) {
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      checkSavedStatus();
    } else {
      setLoading(false);
    }
  }, [videoId, user]);

  const checkSavedStatus = async () => {
    try {
      const res = await fetch(`/api/v1/library/saved/${videoId}`);
      const data = await res.json();
      if (data.success) {
        setIsSaved(data.isSaved);
      }
    } catch (err) {
      console.error('Failed to check saved status', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!user) {
      alert("Please log in to save videos to My List.");
      return;
    }

    // Optimistic toggle
    const previousState = isSaved;
    setIsSaved(!isSaved);

    try {
      await fetch(`/api/v1/library/saved`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: videoId })
      });
    } catch (err) {
      setIsSaved(previousState);
      console.error('Failed to toggle saved video', err);
    }
  };

  if (loading) return null;

  return (
    <button 
      className="btn" 
      onClick={handleToggleSave}
      style={{
        backgroundColor: isSaved ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
        color: 'white',
        borderRadius: '20px',
        padding: '0.5rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}
      title={isSaved ? "Remove from My List" : "Add to My List"}
    >
      {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{isSaved ? 'Saved' : 'My List'}</span>
    </button>
  );
}
