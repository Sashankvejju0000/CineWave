import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

export default function LikeButton({ videoId }) {
  const [likesCount, setLikesCount] = useState(0);
  const [userInteraction, setUserInteraction] = useState(null); // true = liked, false = disliked, null = none
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLikeStatus();
  }, [videoId]);

  const fetchLikeStatus = async () => {
    try {
      const res = await fetch(`/api/v1/videos/${videoId}/likes`);
      const data = await res.json();
      if (data.success) {
        setLikesCount(data.totalLikes);
        setUserInteraction(data.userInteraction);
      }
    } catch (err) {
      console.error('Failed to fetch likes', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (isLike) => {
    // If they click the same button they already pressed, we remove it
    const newInteraction = userInteraction === isLike ? null : isLike;

    // Optimistic UI update
    const previousInteraction = userInteraction;
    let newCount = likesCount;
    if (previousInteraction === true && newInteraction !== true) newCount--;
    if (previousInteraction !== true && newInteraction === true) newCount++;
    
    setUserInteraction(newInteraction);
    setLikesCount(newCount);

    try {
      await fetch(`/api/v1/videos/${videoId}/likes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_like: newInteraction })
      });
    } catch (err) {
      // Revert on error
      setUserInteraction(previousInteraction);
      setLikesCount(likesCount);
      console.error('Failed to toggle like', err);
    }
  };

  if (loading) return null;

  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <button 
        className="btn" 
        onClick={() => handleToggle(true)}
        style={{
          backgroundColor: userInteraction === true ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)',
          color: 'white',
          borderRadius: '20px',
          padding: '0.5rem 1rem'
        }}
      >
        <ThumbsUp size={18} fill={userInteraction === true ? 'white' : 'none'} />
        <span>{likesCount}</span>
      </button>

      <button 
        className="btn" 
        onClick={() => handleToggle(false)}
        style={{
          backgroundColor: userInteraction === false ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)',
          color: 'white',
          borderRadius: '20px',
          padding: '0.5rem 1rem'
        }}
      >
        <ThumbsDown size={18} fill={userInteraction === false ? 'white' : 'none'} />
      </button>
    </div>
  );
}
