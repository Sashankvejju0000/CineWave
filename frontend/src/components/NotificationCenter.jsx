import React, { useState, useEffect } from 'react';
import { Bell, Trash2, Mail } from 'lucide-react';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
    fetchUnreadCount();
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications();
      fetchUnreadCount();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/v1/notifications');
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data || []);
        setLoading(false);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const res = await fetch('/api/v1/notifications/unread/count');
      const data = await res.json();
      if (data.success) {
        setUnreadCount(data.unread_count);
      }
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const res = await fetch(`/api/v1/notifications/${notificationId}/read`, { method: 'PUT' });
      const data = await res.json();
      if (data.success) {
        fetchNotifications();
        fetchUnreadCount();
      }
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      const res = await fetch(`/api/v1/notifications/${notificationId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchNotifications();
        fetchUnreadCount();
      }
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch('/api/v1/notifications/all/read', { method: 'PUT' });
      const data = await res.json();
      if (data.success) {
        fetchNotifications();
        fetchUnreadCount();
      }
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like': return '👍';
      case 'comment': return '💬';
      case 'subscribe': return '🔔';
      case 'new_video': return '🎬';
      case 'message': return '📧';
      default: return '📬';
    }
  };

  const styles = {
    container: {
      padding: '2rem',
      maxWidth: '600px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '2rem'
    },
    title: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '1.5rem',
      fontWeight: 'bold'
    },
    badge: {
      backgroundColor: '#dc2626',
      color: 'white',
      borderRadius: '50%',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.75rem',
      fontWeight: 'bold'
    },
    button: {
      padding: '0.5rem 1rem',
      backgroundColor: 'var(--primary)',
      color: 'white',
      border: 'none',
      borderRadius: '0.25rem',
      cursor: 'pointer',
      fontSize: '0.9rem'
    },
    notificationItem: {
      backgroundColor: 'var(--bg-secondary)',
      padding: '1rem',
      borderRadius: '0.5rem',
      marginBottom: '1rem',
      borderLeft: '4px solid var(--primary)',
      cursor: 'pointer',
      transition: 'background-color 0.2s'
    },
    notificationItemUnread: {
      backgroundColor: '#2d2d3d',
      borderLeft: '4px solid #10b981'
    },
    notificationHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'start',
      marginBottom: '0.5rem'
    },
    notificationTitle: {
      fontSize: '1rem',
      fontWeight: '600',
      marginBottom: '0.25rem'
    },
    notificationTime: {
      fontSize: '0.8rem',
      color: 'var(--text-secondary)'
    },
    notificationActions: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '0.75rem'
    },
    actionButton: {
      padding: '0.25rem 0.75rem',
      fontSize: '0.8rem',
      border: 'none',
      borderRadius: '0.25rem',
      cursor: 'pointer',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)'
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem',
      color: 'var(--text-secondary)'
    }
  };

  if (loading) {
    return <div style={styles.container}><p>Loading notifications...</p></div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <Bell size={28} />
          Notifications
          {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
        </div>
        {unreadCount > 0 && (
          <button style={styles.button} onClick={handleMarkAllAsRead}>
            Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div style={styles.emptyState}>
          <Mail size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div>
          {notifications.map((notification) => (
            <div
              key={notification.id}
              style={{
                ...styles.notificationItem,
                ...(notification.is_read ? {} : styles.notificationItemUnread)
              }}
            >
              <div style={styles.notificationHeader}>
                <div>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                    {getNotificationIcon(notification.notification_type)}
                  </div>
                  <div style={styles.notificationTitle}>
                    {notification.title}
                  </div>
                  <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                    {notification.message}
                  </p>
                </div>
              </div>

              <div style={styles.notificationTime}>
                {new Date(notification.created_at).toLocaleDateString()} at{' '}
                {new Date(notification.created_at).toLocaleTimeString()}
              </div>

              <div style={styles.notificationActions}>
                {!notification.is_read && (
                  <button
                    style={styles.actionButton}
                    onClick={() => handleMarkAsRead(notification.id)}
                  >
                    Mark as Read
                  </button>
                )}
                {notification.action_url && (
                  <button
                    style={styles.actionButton}
                    onClick={() => window.location.href = notification.action_url}
                  >
                    View
                  </button>
                )}
                <button
                  style={{ ...styles.actionButton, color: '#dc2626' }}
                  onClick={() => handleDelete(notification.id)}
                >
                  <Trash2 size={14} style={{ display: 'inline' }} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
