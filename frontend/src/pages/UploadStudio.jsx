import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Upload as UploadIcon, Users, Heart, Eye, DollarSign } from 'lucide-react';

export default function UploadStudio() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('upload');
  
  // Upload State
  const [formData, setFormData] = useState({
    title: '', description: '', video_url: '', thumbnail_url: '', category: 'Trending Now'
  });
  const [status, setStatus] = useState(null);

  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (activeTab === 'analytics') {
      fetchAnalytics();
    }
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch('/api/v1/analytics');
      const data = await res.json();
      if (data.success) {
        setAnalytics(data.data);
      }
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'info', text: 'Uploading...' });

    try {
      const res = await fetch('/api/v1/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      const data = await res.json();
      if (data.success) {
        setStatus({ type: 'success', text: 'Video uploaded successfully!' });
        setTimeout(() => navigate('/'), 1500);
      } else {
        setStatus({ type: 'error', text: data.error || 'Upload failed' });
      }
    } catch (err) {
      setStatus({ type: 'error', text: 'Network error occurred' });
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px' }}>
      
      {/* Studio Header & Tabs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Creator Studio</h1>
        <div style={{ display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '5px', borderRadius: '8px' }}>
          <button 
            onClick={() => setActiveTab('upload')}
            style={{ 
              ...tabStyle, 
              background: activeTab === 'upload' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'upload' ? 'white' : 'var(--text-secondary)'
            }}
          >
            <UploadIcon size={18} /> Upload Video
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            style={{ 
              ...tabStyle, 
              background: activeTab === 'analytics' ? 'var(--primary)' : 'transparent',
              color: activeTab === 'analytics' ? 'white' : 'var(--text-secondary)'
            }}
          >
            <BarChart3 size={18} /> Analytics
          </button>
        </div>
      </div>

      {activeTab === 'upload' && (
        <div className="glass-panel" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ marginBottom: '20px' }}>Publish New Content</h2>
          {status && <div className={`toast-alert toast-${status.type}`}>{status.text}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Video Title</label>
              <input type="text" className="form-input" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="E.g., Epic Action Trailer" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Tell viewers about your video..."></textarea>
            </div>
            <div className="form-group">
              <label className="form-label">Video URL (MP4 Link)</label>
              <input type="url" className="form-input" required value={formData.video_url} onChange={e => setFormData({...formData, video_url: e.target.value})} placeholder="http://commondatastorage.googleapis.com/.../video.mp4" />
            </div>
            <div className="form-group">
              <label className="form-label">Thumbnail URL</label>
              <input type="url" className="form-input" value={formData.thumbnail_url} onChange={e => setFormData({...formData, thumbnail_url: e.target.value})} placeholder="https://images.unsplash.com/..." />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} style={{ cursor: 'pointer' }}>
                <option value="Trending Now">Trending Now</option>
                <option value="Action & Adventure">Action & Adventure</option>
                <option value="Comedies">Comedies</option>
                <option value="New Releases">New Releases</option>
                <option value="Documentaries">Documentaries</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Publish Video</button>
          </form>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div>
          {loadingStats ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>Loading analytics...</div>
          ) : analytics ? (
            <>
              {/* Stat Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <StatCard icon={<Eye size={24} color="#3b82f6" />} title="Total Views" value={analytics.totals.views.toLocaleString()} />
                <StatCard icon={<Heart size={24} color="#ef4444" />} title="Total Likes" value={analytics.totals.likes.toLocaleString()} />
                <StatCard icon={<Users size={24} color="#10b981" />} title="Subscribers" value={analytics.totals.subscribers.toLocaleString()} />
                <StatCard icon={<DollarSign size={24} color="#f59e0b" />} title="Est. Revenue" value={`$${analytics.totals.revenue}`} />
              </div>

              {/* Video Breakdown */}
              <h2 style={{ marginBottom: '1.5rem' }}>Video Performance</h2>
              <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '8px', overflow: 'hidden' }}>
                <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                      <th style={{ padding: '1rem' }}>Video</th>
                      <th style={{ padding: '1rem' }}>Views</th>
                      <th style={{ padding: '1rem' }}>Likes</th>
                      <th style={{ padding: '1rem' }}>Comments</th>
                      <th style={{ padding: '1rem' }}>Published</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.videos.length === 0 ? (
                      <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'gray' }}>No videos published yet.</td></tr>
                    ) : (
                      analytics.videos.map(v => (
                        <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '1rem', fontWeight: 500 }}>{v.title}</td>
                          <td style={{ padding: '1rem' }}>{v.views}</td>
                          <td style={{ padding: '1rem' }}>{v.likes}</td>
                          <td style={{ padding: '1rem' }}>{v.comments}</td>
                          <td style={{ padding: '1rem', color: 'gray', fontSize: '0.9rem' }}>{new Date(v.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'red' }}>Failed to load analytics data.</div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value }) {
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '12px' }}>
        {icon}
      </div>
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.2rem', fontWeight: 600, textTransform: 'uppercase' }}>{title}</p>
        <h3 style={{ fontSize: '2rem', fontWeight: 800, margin: 0 }}>{value}</h3>
      </div>
    </div>
  );
}

const tabStyle = {
  border: 'none',
  padding: '0.6rem 1.2rem',
  borderRadius: '6px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontWeight: 600,
  fontSize: '0.95rem',
  transition: 'all 0.2s ease'
};
