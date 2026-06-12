import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import SaveButton from '../components/SaveButton';
import SubscribeButton from '../components/SubscribeButton';
import CustomVideoPlayer from '../components/CustomVideoPlayer';

const VideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoggedHistory = useRef(false);

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const res = await fetch(`/api/v1/videos/${id}`);
        const data = await res.json();
        
        if (data.success) {
          setVideo(data.data);
          // Log watch history if haven't done it yet this render
          if (!hasLoggedHistory.current) {
            hasLoggedHistory.current = true;
            fetch(`/api/v1/library/history`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ video_id: id })
            }).catch(e => console.error('Failed to log history', e));
          }
        } else {
          setError(data.error || 'Failed to fetch video');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };
    
    fetchVideo();
  }, [id]);

  if (loading) return <div className="netflix-dashboard" style={{display:'flex', justifyContent:'center', alignItems:'center', color:'white', height:'100vh'}}>Loading...</div>;
  if (error || !video) return <div className="netflix-dashboard" style={{display:'flex', justifyContent:'center', alignItems:'center', color:'white', height:'100vh'}}>Error: {error}</div>;

  return (
    <div className="netflix-dashboard" style={{ padding: '2rem 4%', marginTop: 0 }}>
      <button 
        onClick={() => navigate(-1)}
        style={{ background: 'transparent', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer', marginBottom: '1rem' }}
      >
        &larr; Back to Browse
      </button>

      {/* Video Container */}
      <div style={{ width: '100%', height: '70vh', backgroundColor: 'black', borderRadius: '8px', overflow: 'hidden' }}>
        <CustomVideoPlayer videoUrl={video.video_url} videoId={video.id} />
      </div>

      {/* Info & Social Section */}
      <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Title, Views & Likes row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{video.title}</h1>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <span>{parseInt(video.views).toLocaleString()} views</span>
              <span>•</span>
              <span>{new Date(video.created_at).toLocaleDateString()}</span>
            </div>
            
            {/* Creator Info */}
            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link to={`/creator/${video.uploader_username}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'white' }}>
                <img 
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${video.uploader_username}`} 
                  alt={video.uploader_username} 
                  style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--border-color)' }}
                />
                <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>{video.uploader_username}</span>
              </Link>
              <SubscribeButton creatorId={video.uploader_id} />
            </div>

          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '1rem' }}>
            <SaveButton videoId={video.id} />
            <LikeButton videoId={video.id} />
          </div>
        </div>

        {/* Description */}
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '8px' }}>
          <p style={{ lineHeight: 1.6, color: 'var(--text-secondary)' }}>
            {video.description || 'No description provided.'}
          </p>
        </div>

        {/* Comments Section */}
        <CommentSection videoId={video.id} />

      </div>
    </div>
  );
};

export default VideoPlayer;
