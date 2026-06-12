import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Filter } from 'lucide-react';
import VideoCard from '../components/VideoCard';

export default function Search() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('latest');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const categories = ['All', 'Trending Now', 'Action & Adventure', 'Comedies', 'New Releases', 'Documentaries'];
  const sortOptions = [
    { id: 'latest', label: 'Latest' },
    { id: 'popular', label: 'Most Popular' },
    { id: 'oldest', label: 'Oldest' }
  ];

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchResults();
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [query, category, sort]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/videos/search?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}&sort=${sort}`);
      const data = await res.json();
      if (data.success) {
        setResults(data.data);
      }
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '4rem 2rem', background: 'radial-gradient(circle at top, #1a142c 0%, #0d0a14 100%)' }}>
      
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Glowing Search Bar */}
        <div style={{ position: 'relative', marginBottom: '3rem', display: 'flex', justifyContent: 'center' }}>
          <div style={{ 
            position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', 
            width: '60%', height: '100%', background: 'var(--primary)', 
            filter: 'blur(50px)', opacity: 0.15, zIndex: 0, borderRadius: '100px'
          }}></div>
          
          <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '800px', display: 'flex', alignItems: 'center' }}>
            <SearchIcon size={28} color="var(--primary)" style={{ position: 'absolute', left: '24px' }} />
            <input 
              type="text" 
              placeholder="Search for movies, shows, genres..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '1.5rem 1.5rem 1.5rem 70px',
                fontSize: '1.25rem',
                color: 'white',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                borderRadius: '100px',
                outline: 'none',
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                transition: 'all 0.3s ease',
              }}
              onFocus={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.06)'}
              onBlur={(e) => e.target.style.background = 'rgba(255, 255, 255, 0.03)'}
            />
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '4rem', alignItems: 'center' }}>
          
          {/* Category Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', justifyContent: 'center' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                style={{
                  background: category === cat ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255,255,255,0.05)',
                  color: category === cat ? 'white' : 'var(--text-secondary)',
                  border: `1px solid ${category === cat ? 'transparent' : 'rgba(255,255,255,0.1)'}`,
                  padding: '0.6rem 1.2rem',
                  borderRadius: '100px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  transition: 'all 0.2s ease',
                  boxShadow: category === cat ? '0 4px 15px rgba(212, 175, 55, 0.3)' : 'none'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort Options */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Filter size={18} color="var(--text-secondary)" />
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>Sort By:</span>
            {sortOptions.map(s => (
              <button
                key={s.id}
                onClick={() => setSort(s.id)}
                style={{
                  background: 'transparent',
                  color: sort === s.id ? 'var(--primary)' : 'var(--text-muted)',
                  border: 'none',
                  borderBottom: sort === s.id ? '2px solid var(--primary)' : '2px solid transparent',
                  padding: '0.2rem 0',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  transition: 'all 0.2s ease',
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        <div style={{ position: 'relative', minHeight: '300px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <div className="spin" style={{ width: '40px', height: '40px', border: '3px solid rgba(212,175,55,0.2)', borderTopColor: 'var(--primary)', borderRadius: '50%' }}></div>
            </div>
          ) : results.length > 0 ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
              gap: '2rem' 
            }}>
              {results.map((video, idx) => (
                <div key={video.id} style={{ 
                  animation: `fadeInUp 0.5s ease forwards`,
                  animationDelay: `${idx * 0.05}s`,
                  opacity: 0,
                  transform: 'translateY(20px)'
                }}>
                  <VideoCard video={video} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '4rem' }}>
              <SearchIcon size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
              <h3>No results found</h3>
              <p>Try adjusting your search or filters to find what you're looking for.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
