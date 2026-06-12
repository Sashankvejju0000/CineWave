import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import VideoRow from '../components/VideoRow';
import SubscribeButton from '../components/SubscribeButton';

export default function CreatorProfile() {
  const { username } = useParams();
  const [creator, setCreator] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/v1/creators/profile/${username}`);
        const data = await res.json();
        
        if (data.success) {
          setCreator(data.creator);
          setVideos(data.videos);
        } else {
          setError(data.error || 'Creator not found');
        }
      } catch (err) {
        setError('Network error fetching creator');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [username]);

  if (loading) return <div className="netflix-dashboard" style={{display:'flex', justifyContent:'center', alignItems:'center', color:'white'}}>Loading...</div>;
  if (error || !creator) return <div className="netflix-dashboard" style={{display:'flex', justifyContent:'center', alignItems:'center', color:'white'}}>Error: {error}</div>;

  return (
    <div className="netflix-dashboard" style={{ paddingTop: '5rem' }}>
      {/* Creator Header */}
      <div style={{ 
        padding: '3rem 4%', 
        background: 'linear-gradient(to top, var(--bg-main) 0%, rgba(212, 175, 55, 0.1) 100%)',
        display: 'flex',
        alignItems: 'center',
        gap: '2rem',
        marginBottom: '2rem'
      }}>
        <img 
          src={creator.profile_image_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${creator.username}`}
          alt={creator.username}
          style={{ width: '150px', height: '150px', borderRadius: '50%', border: '4px solid var(--primary)', objectFit: 'cover' }}
        />
        
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '0.5rem' }}>{creator.full_name || creator.username}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '1rem' }}>
            @{creator.username} • {creator.subscriber_count} subscribers
          </p>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: 1.5, marginBottom: '1.5rem' }}>
            {creator.bio || "This creator hasn't written a bio yet."}
          </p>
          
          <SubscribeButton creatorId={creator.id} />
        </div>
      </div>

      {/* Videos Row */}
      <VideoRow title="Uploads" videos={videos} />
      
      {videos.length === 0 && (
        <div style={{ padding: '4rem 4%', textAlign: 'center', color: 'var(--text-muted)' }}>
          <h3 style={{ fontSize: '1.5rem' }}>No videos uploaded yet.</h3>
        </div>
      )}
    </div>
  );
}
