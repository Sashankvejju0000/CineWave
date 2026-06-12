import React, { useRef } from 'react';
import VideoCard from './VideoCard';

const VideoRow = ({ title, videos }) => {
  const rowRef = useRef(null);

  if (!videos || videos.length === 0) return null;

  const scroll = (offset) => {
    if (rowRef.current) {
      rowRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div className="video-row">
      <h2 className="video-row-title">{title}</h2>
      
      {/* Scroll Controls */}
      <button 
        onClick={() => scroll(-500)}
        style={{
          position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', 
          zIndex: 20, background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', 
          height: '100%', width: '4%', cursor: 'pointer', fontSize: '2rem'
        }}
      >
        &#8249;
      </button>
      
      <div className="video-row-posters" ref={rowRef}>
        {videos.map(video => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>

      <button 
        onClick={() => scroll(500)}
        style={{
          position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)', 
          zIndex: 20, background: 'rgba(0,0,0,0.5)', border: 'none', color: 'white', 
          height: '100%', width: '4%', cursor: 'pointer', fontSize: '2rem'
        }}
      >
        &#8250;
      </button>
    </div>
  );
};

export default VideoRow;
