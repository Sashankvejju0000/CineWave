import React from 'react';
import { useNavigate } from 'react-router-dom';

const VideoCard = ({ video }) => {
  const navigate = useNavigate();

  const handlePlay = () => {
    navigate(`/watch/${video.id}`);
  };

  // Ensure there's a fallback thumbnail
  const thumbnailUrl = video.thumbnail_url || 'https://images.unsplash.com/photo-1616530940355-351fabd9524b?w=500&auto=format&fit=crop&q=60';

  return (
    <div className="video-card" onClick={handlePlay}>
      <img src={thumbnailUrl} alt={video.title} />
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
        padding: '20px 10px 10px 10px',
        opacity: 0,
        transition: 'opacity 0.3s',
      }}
      className="video-card-overlay"
      onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
      onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
      >
        <h4 style={{ color: 'white', margin: 0, fontSize: '0.9rem' }}>{video.title}</h4>
        <div style={{ display: 'flex', gap: '5px', marginTop: '5px', alignItems: 'center' }}>
          <span style={{ color: '#46d369', fontWeight: 'bold', fontSize: '0.8rem' }}>New</span>
          <span style={{ color: '#fff', fontSize: '0.7rem', border: '1px solid rgba(255,255,255,0.4)', padding: '0 4px' }}>HD</span>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;
