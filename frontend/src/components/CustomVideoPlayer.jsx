import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Settings } from 'lucide-react';

export default function CustomVideoPlayer({ videoUrl, videoId }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Mocks
  const [quality, setQuality] = useState('1080p');
  const [subtitle, setSubtitle] = useState('Off');
  const [showControls, setShowControls] = useState(true);

  // Sync with backend
  const lastSyncTime = useRef(0);
  const hideControlsTimeout = useRef(null);

  useEffect(() => {
    // Fetch initial playback position
    const fetchPosition = async () => {
      try {
        const res = await fetch(`/api/v1/library/history/${videoId}`);
        const data = await res.json();
        if (data.success && data.playback_position > 0 && videoRef.current) {
          videoRef.current.currentTime = data.playback_position;
        }
      } catch (e) {
        console.error('Failed to fetch position', e);
      }
    };
    fetchPosition();
  }, [videoId]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const duration = videoRef.current.duration;
    setProgress((current / duration) * 100);

    // Sync to backend every 5 seconds
    if (current - lastSyncTime.current > 5) {
      lastSyncTime.current = current;
      fetch(`/api/v1/library/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: videoId, playback_position: Math.floor(current) })
      }).catch(e => console.error(e));
    }
  };

  const handleSeek = (e) => {
    const seekTime = (e.target.value / 100) * videoRef.current.duration;
    videoRef.current.currentTime = seekTime;
    setProgress(e.target.value);
  };

  const toggleMute = () => {
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e) => {
    const vol = e.target.value;
    videoRef.current.volume = vol;
    setVolume(vol);
    if (vol > 0 && isMuted) {
      videoRef.current.muted = false;
      setIsMuted(false);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (hideControlsTimeout.current) clearTimeout(hideControlsTimeout.current);
    hideControlsTimeout.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  return (
    <div 
      ref={containerRef} 
      style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: 'black', overflow: 'hidden' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        onTimeUpdate={handleTimeUpdate}
        onClick={togglePlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Custom Subtitles Display (Mock) */}
      {subtitle !== 'Off' && isPlaying && (
        <div style={{
          position: 'absolute',
          bottom: '15%',
          width: '100%',
          textAlign: 'center',
          pointerEvents: 'none'
        }}>
          <span style={{
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '0.2rem 1rem',
            fontSize: '1.2rem',
            borderRadius: '4px'
          }}>
            [Mock {subtitle} Subtitles enabled]
          </span>
        </div>
      )}

      {/* Custom Controls */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
        padding: '2rem 1rem 1rem 1rem',
        display: showControls ? 'flex' : 'none',
        flexDirection: 'column',
        gap: '0.5rem',
        transition: 'opacity 0.3s ease'
      }}>
        {/* Progress Bar */}
        <input 
          type="range" 
          min="0" max="100" 
          value={progress || 0} 
          onChange={handleSeek}
          style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--primary)' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            {/* Play/Pause */}
            <button onClick={togglePlay} style={btnStyle}>
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            </button>

            {/* Volume */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button onClick={toggleMute} style={btnStyle}>
                {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input 
                type="range" 
                min="0" max="1" step="0.05" 
                value={isMuted ? 0 : volume} 
                onChange={handleVolumeChange}
                style={{ width: '80px', cursor: 'pointer', accentColor: 'white' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', position: 'relative' }}>
            
            {/* Settings Gear */}
            <button onClick={() => setShowSettings(!showSettings)} style={btnStyle}>
              <Settings size={20} className={showSettings ? "spin" : ""} />
            </button>

            {showSettings && (
              <div style={{
                position: 'absolute',
                bottom: '40px',
                right: '40px',
                background: 'rgba(20,20,20,0.95)',
                border: '1px solid #333',
                borderRadius: '8px',
                padding: '1rem',
                minWidth: '150px',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                zIndex: 10
              }}>
                <div>
                  <h4 style={{ color: 'gray', fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Quality</h4>
                  {['4K', '1080p', '720p', '480p'].map(q => (
                    <div 
                      key={q} 
                      onClick={() => setQuality(q)}
                      style={{ padding: '4px 0', cursor: 'pointer', color: quality === q ? 'var(--primary)' : 'white', fontSize: '0.9rem' }}
                    >
                      {q} {quality === q && '✓'}
                    </div>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid #333', paddingTop: '0.5rem' }}>
                  <h4 style={{ color: 'gray', fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Subtitles</h4>
                  {['Off', 'English', 'Spanish'].map(s => (
                    <div 
                      key={s} 
                      onClick={() => setSubtitle(s)}
                      style={{ padding: '4px 0', cursor: 'pointer', color: subtitle === s ? 'var(--primary)' : 'white', fontSize: '0.9rem' }}
                    >
                      {s} {subtitle === s && '✓'}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fullscreen */}
            <button onClick={toggleFullscreen} style={btnStyle}>
              <Maximize size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const btnStyle = {
  background: 'transparent',
  border: 'none',
  color: 'white',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  padding: '4px'
};
