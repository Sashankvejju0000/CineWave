import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoRow from '../components/VideoRow';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [videosByCategory, setVideosByCategory] = useState({});
  const [subscribedVideos, setSubscribedVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchVideos();
      fetchSubscribedVideos();
    }
  }, [user]);

  const fetchVideos = async () => {
    try {
      const res = await fetch('/api/v1/videos');
      const data = await res.json();
      if (data.success && data.grouped) {
        if (Object.keys(data.grouped).length === 0) {
          setVideosByCategory(getMockVideos());
        } else {
          setVideosByCategory(data.grouped);
        }
      }
    } catch (err) {
      console.error(err);
      setVideosByCategory(getMockVideos());
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscribedVideos = async () => {
    try {
      const res = await fetch('/api/v1/creators/subscriptions/videos');
      const data = await res.json();
      if (data.success) {
        setSubscribedVideos(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch subscribed videos', err);
    }
  };

  const getMockVideos = () => {
    const mockCategories = ['Trending Now', 'Action & Adventure', 'Comedies', 'New Releases'];
    const mockVideos = {};
    mockCategories.forEach(cat => {
      mockVideos[cat] = Array(8).fill(0).map((_, i) => ({
        id: `mock-${cat}-${i}`,
        title: `${cat} Movie ${i + 1}`,
        thumbnail_url: `https://images.unsplash.com/photo-1616530940355-351fabd9524b?w=500&auto=format&fit=crop&q=60`,
        video_url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        category: cat
      }));
    });
    return mockVideos;
  };

  // 1. Render Landing Page for Guest Users (kept simple)
  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h1 className="gradient-text glow-text" style={{ fontSize: '4rem', fontWeight: 800 }}>CineWave</h1>
        <p style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>Next-Generation Video Streaming Platform</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '2rem' }}>
          <Link to="/signup" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">Sign In</Link>
        </div>
      </div>
    );
  }

  // Find a featured video for the Hero section
  const allVideos = Object.values(videosByCategory).flat();
  const featuredVideo = allVideos.length > 0 ? allVideos[0] : null;

  return (
    <div className="netflix-dashboard">
      {/* Hero Section */}
      <div className="netflix-hero" style={{ 
        backgroundImage: `url(${featuredVideo ? featuredVideo.thumbnail_url : 'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=1200&auto=format&fit=crop&q=80'})` 
      }}>
        <div className="netflix-hero-vignette"></div>
        <div className="netflix-hero-content">
          <h1 className="netflix-hero-title">{featuredVideo ? featuredVideo.title : 'CineWave Original'}</h1>
          <p className="netflix-hero-description">
            {featuredVideo && featuredVideo.description ? featuredVideo.description : 
            'Experience the next generation of high quality video streaming. Watch thousands of movies and TV shows anytime, anywhere.'}
          </p>
          <div className="netflix-hero-buttons">
            <button className="btn-play" onClick={() => featuredVideo && navigate(`/watch/${featuredVideo.id}`)}>
              ▶ Play
            </button>
            <button className="btn-more-info">
              ⓘ More Info
            </button>
          </div>
        </div>
      </div>

      {/* Video Rows */}
      <div style={{ marginTop: '-150px', position: 'relative', zIndex: 3 }}>
        {subscribedVideos.length > 0 && (
          <VideoRow title="From Your Subscriptions" videos={subscribedVideos} />
        )}
        
        {Object.keys(videosByCategory).map(category => (
          <VideoRow key={category} title={category} videos={videosByCategory[category]} />
        ))}
      </div>

      {/* Admin/Creator Tool Access (Netflix doesn't show this on dashboard, but we need it) */}
      {(user.role === 'creator' || user.role === 'admin') && (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <Link to="/upload" className="btn btn-primary">Upload to Studio</Link>
        </div>
      )}
    </div>
  );
}
