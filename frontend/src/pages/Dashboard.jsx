import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import VideoRow from '../components/VideoRow';
import { Film, UploadCloud, Users, Sparkles, Play } from 'lucide-react';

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

  // 1. Render Premium Landing Page for Guest Users
  if (!user) {
    return (
      <div style={styles.landingContainer}>
        {/* Main Hero block */}
        <div style={styles.landingHero}>
          <div style={styles.radialGlow} />
          <h1 className="gradient-text glow-text" style={styles.landingTitle}>CineWave</h1>
          <p style={styles.landingTagline}>Next-Generation Video Streaming & Creator Hub</p>
          <p style={styles.landingSubtext}>
            Step into a luxurious cinematic space. Watch high-fidelity content, interact with creators, or upload and monetize your own work.
          </p>
          
          <div style={styles.ctaWrapper}>
            <Link to="/signup" className="btn btn-primary" style={styles.ctaPrimary}>
              <Play size={18} fill="#fff" />
              <span>Get Started</span>
            </Link>
            <Link to="/login" className="btn btn-secondary" style={styles.ctaSecondary}>
              <span>Sign In</span>
            </Link>
          </div>
        </div>

        {/* Features grid */}
        <div style={styles.featuresGrid}>
          <div className="glass-panel" style={styles.featureCard}>
            <Film size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
            <h3 style={styles.featureHeading}>Cinematic Player</h3>
            <p style={styles.featureText}>
              Custom HTML5 media player featuring interactive quality selection, volume controls, theater mode, and smooth rendering.
            </p>
          </div>

          <div className="glass-panel" style={styles.featureCard}>
            <UploadCloud size={32} color="var(--secondary)" style={{ marginBottom: '1rem' }} />
            <h3 style={styles.featureHeading}>Creator Upload Studio</h3>
            <p style={styles.featureText}>
              Equipped with video uploads, custom metadata management, subscribers metrics tracking, and monetization options.
            </p>
          </div>

          <div className="glass-panel" style={styles.featureCard}>
            <Users size={32} color="var(--accent)" style={{ marginBottom: '1rem' }} />
            <h3 style={styles.featureHeading}>Social & Community</h3>
            <p style={styles.featureText}>
              Connect through comments, likes, and creator subscription systems. Shape your community feeds in real-time.
            </p>
          </div>

          <div className="glass-panel" style={styles.featureCard}>
            <Sparkles size={32} color="#06B6D4" style={{ marginBottom: '1rem' }} />
            <h3 style={styles.featureHeading}>Smart Suggestions</h3>
            <p style={styles.featureText}>
              Watch history categorization and personalized recommendations feed tailored precisely to your favorite genres.
            </p>
          </div>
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

const styles = {
  landingContainer: {
    maxWidth: '1200px',
    width: '100%',
    margin: '0 auto',
    padding: '4rem 2rem 6rem 2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  landingHero: {
    position: 'relative',
    textAlign: 'center',
    maxWidth: '800px',
    marginBottom: '5rem',
    zIndex: 1
  },
  radialGlow: {
    position: 'absolute',
    top: '-30%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(229, 9, 20, 0.25) 0%, transparent 70%)',
    zIndex: -1,
    pointerEvents: 'none'
  },
  landingTitle: {
    fontSize: '5rem',
    fontWeight: 800,
    letterSpacing: '-1.5px',
    marginBottom: '1rem',
    lineHeight: 1
  },
  landingTagline: {
    fontSize: '1.8rem',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: '1.5rem'
  },
  landingSubtext: {
    fontSize: '1.1rem',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    marginBottom: '2.5rem'
  },
  ctaWrapper: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1.5rem'
  },
  ctaPrimary: {
    padding: '1rem 2rem',
    fontSize: '1.05rem',
    boxShadow: '0 0 25px rgba(229, 9, 20, 0.4)'
  },
  ctaSecondary: {
    padding: '1rem 2rem',
    fontSize: '1.05rem'
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    width: '100%'
  },
  featureCard: {
    padding: '2.5rem 2rem',
    height: '100%'
  },
  featureHeading: {
    fontSize: '1.25rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    marginBottom: '0.75rem'
  },
  featureText: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5
  }
};
