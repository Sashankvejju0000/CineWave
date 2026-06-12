import React, { useState, useEffect } from 'react';
import { Bell, BellRing } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SubscribeButton({ creatorId, initialCount = 0 }) {
  const { user } = useAuth();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);

  // You can optionally pass sub count down, but it's simpler to just manage state if needed
  // This button is mostly about the toggle action

  useEffect(() => {
    if (user && user.id !== creatorId) {
      checkSubscription();
    } else {
      setLoading(false);
    }
  }, [creatorId, user]);

  const checkSubscription = async () => {
    try {
      const res = await fetch(`/api/v1/creators/subscribe/${creatorId}`);
      const data = await res.json();
      if (data.success) {
        setIsSubscribed(data.isSubscribed);
      }
    } catch (err) {
      console.error('Failed to check sub status', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async () => {
    if (!user) {
      alert("Please log in to subscribe to creators.");
      return;
    }

    const previousState = isSubscribed;
    setIsSubscribed(!isSubscribed);

    try {
      await fetch(`/api/v1/creators/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ creator_id: creatorId })
      });
    } catch (err) {
      setIsSubscribed(previousState);
      console.error('Failed to toggle subscription', err);
    }
  };

  if (loading || (user && user.id === creatorId)) return null;

  return (
    <button 
      className="btn" 
      onClick={handleToggle}
      style={{
        backgroundColor: isSubscribed ? 'rgba(255,255,255,0.15)' : 'white',
        color: isSubscribed ? 'white' : 'black',
        borderRadius: '20px',
        padding: '0.4rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontWeight: 700,
        fontSize: '0.9rem'
      }}
    >
      {isSubscribed ? <BellRing size={16} /> : <Bell size={16} />}
      <span>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
    </button>
  );
}
