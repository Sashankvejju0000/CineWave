import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function CommentSection({ videoId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [videoId]);

  const fetchComments = async () => {
    try {
      const res = await fetch(`/api/v1/videos/${videoId}/comments`);
      const data = await res.json();
      if (data.success) {
        setComments(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch comments', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch(`/api/v1/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: videoId, content: newComment })
      });
      const data = await res.json();
      if (data.success) {
        // Optimistically add to top of list with user's info
        const addedComment = {
          ...data.data,
          author_name: user.username,
          author_avatar: user.profile_image_url
        };
        setComments([addedComment, ...comments]);
        setNewComment('');
      } else {
        alert('Failed to post comment');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--bg-card)', borderRadius: '8px' }}>
      <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'white' }}>
        {comments.length} Comments
      </h3>

      {user ? (
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <img 
            src={user.profile_image_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=fallback'} 
            alt="avatar" 
            style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <div style={{ flex: 1 }}>
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                borderBottom: '1px solid var(--border-color)',
                color: 'white',
                padding: '0.5rem 0',
                outline: 'none',
                fontSize: '1rem'
              }}
            />
            {newComment.trim() && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}>
                  Comment
                </button>
              </div>
            )}
          </div>
        </form>
      ) : (
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Log in to leave a comment.</p>
      )}

      {loading ? (
        <p>Loading comments...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {comments.map(c => (
            <div key={c.id} style={{ display: 'flex', gap: '1rem' }}>
              <img 
                src={c.author_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.author_name}`} 
                alt="avatar" 
                style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 'bold', color: 'white', fontSize: '0.9rem' }}>@{c.author_name}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ color: 'var(--text-primary)', marginTop: '0.25rem', fontSize: '0.95rem' }}>
                  {c.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
