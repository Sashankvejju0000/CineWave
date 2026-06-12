import React, { useEffect, useState } from 'react';
import VideoRow from '../components/VideoRow';

export default function MyLibrary() {
  const [history, setHistory] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLibrary();
  }, []);

  const fetchLibrary = async () => {
    try {
      const [historyRes, savedRes] = await Promise.all([
        fetch('/api/v1/library/history'),
        fetch('/api/v1/library/saved')
      ]);

      const historyData = await historyRes.json();
      const savedData = await savedRes.json();

      if (historyData.success) setHistory(historyData.data);
      if (savedData.success) setSaved(savedData.data);
    } catch (err) {
      console.error('Error fetching library', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="netflix-dashboard" style={{display:'flex', justifyContent:'center', alignItems:'center', color:'white'}}>Loading...</div>;

  return (
    <div className="netflix-dashboard" style={{ paddingTop: '5rem' }}>
      <div style={{ paddingLeft: '4%', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>My Library</h1>
      </div>

      <VideoRow title="My List (Saved Videos)" videos={saved} />
      
      <VideoRow title="Watch History" videos={history} />

      {history.length === 0 && saved.length === 0 && (
        <div style={{ padding: '4rem 4%', textAlign: 'center', color: 'var(--text-muted)' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Your library is empty</h3>
          <p>Watch some videos or add them to your list!</p>
        </div>
      )}
    </div>
  );
}
