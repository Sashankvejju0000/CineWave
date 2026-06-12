import React, { useState, useEffect } from 'react';
import { Bell, Trash2, Mail, CheckCircle } from 'lucide-react';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read

  useEffect(() => {
    fetchNotifications();
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications();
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
        // Calculate unread count
        const unread = (data.data || []).filter(n => !n.is_read).length;
        setUnreadCount(unread);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const res = await fetch(`/api/v1/notifications/${notificationId}/read`, { method: 'PUT' });
      const data = await res.json();
      if (data.success) {
        fetchNotifications();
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

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.is_read;
    if (filter === 'read') return n.is_read;
    return true;
  });

  const styles = {
    container: {
      padding: '2rem',
      maxWidth: '700px',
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
      gap: '1rem',
      fontSize: '1.8rem',
      fontWeight: 'bold'
    },
    badge: {
      backgroundColor: '#dc2626',
      color: 'white',
      borderRadius: '50%',
      width: '28px',
      height: '28px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '0.8rem',
      fontWeight: 'bold'
    },
    controls: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1.5rem'
    },
    filterBtn: {
      padding: '0.5rem 1rem',
      border: '1px solid var(--border)',
      borderRadius: '0.25rem',
      backgroundColor: 'var(--bg-secondary)',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      fontSize: '0.9rem'
    },
    filterBtnActive: {
      backgroundColor: 'var(--primary)',
      color: 'white',
      borderColor: 'var(--primary)'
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
      padding: '1.25rem',
      borderRadius: '0.5rem',
      marginBottom: '1rem',
      borderLeft: '4px solid var(--primary)',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start'
    },
    notificationItemUnread: {
      backgroundColor: '#2d2d3d',
      borderLeft: '4px solid #10b981'
    },
    notificationContent: {
      flex: 1
    },
    notificationHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      marginBottom: '0.5rem'
    },
    icon: {
      fontSize: '1.5rem'
    },
    notificationTitle: {
      fontSize: '1rem',
      fontWeight: '600'
    },
    notificationMessage: {
      fontSize: '0.9rem',
      color: 'var(--text-secondary)',
      marginTop: '0.5rem'
    },
    notificationTime: {
      fontSize: '0.8rem',
      color: 'var(--text-secondary)',
      marginTop: '0.5rem'
    },
    notificationActions: {
      display: 'flex',
      gap: '0.5rem',
      marginLeft: '1rem'
    },
    actionBtn: {
      padding: '0.4rem 0.8rem',
      fontSize: '0.8rem',
      border: 'none',
      borderRadius: '0.25rem',
      cursor: 'pointer',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      transition: 'background-color 0.2s'
    },
    actionBtnDanger: {
      color: '#dc2626'
    },
    emptyState: {
      textAlign: 'center',
      padding: '3rem 1rem',
      color: 'var(--text-secondary)'
    },
    emptyIcon: {
      fontSize: '3rem',
      opacity: 0.5,
      marginBottom: '1rem'
    }
  };

  if (loading) {
    return <div style={styles.container}><p>Loading notifications...</p></div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <Bell size={32} />
          <span>Notifications</span>
          {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
        </div>
      </div>

      {notifications.length > 0 && (
        <div style={styles.controls}>
          <button
            style={{
              ...styles.filterBtn,
              ...(filter === 'all' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button
            style={{
              ...styles.filterBtn,
              ...(filter === 'unread' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          <button
            style={{
              ...styles.filterBtn,
              ...(filter === 'read' ? styles.filterBtnActive : {})
            }}
            onClick={() => setFilter('read')}
          >
            Read ({notifications.length - unreadCount})
          </button>
          
          {unreadCount > 0 && (
            <button style={styles.button} onClick={handleMarkAllAsRead}>
              Mark All Read
            </button>
          )}
        </div>
      )}

      {filteredNotifications.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>
            <Mail size={64} style={{ opacity: 0.5 }} />
          </div>
          <p>
            {notifications.length === 0
              ? 'No notifications yet. You\'re all caught up!'
              : 'No notifications in this filter'}
          </p>
        </div>
      ) : (
        <div>
          {filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              style={{
                ...styles.notificationItem,
                ...(notification.is_read ? {} : styles.notificationItemUnread)
              }}
            >
              <div style={styles.notificationContent}>
                <div style={styles.notificationHeader}>
                  <span style={styles.icon}>{getNotificationIcon(notification.notification_type)}</span>
                  <div style={styles.notificationTitle}>
                    {notification.title}
                  </div>
                </div>
                
                {notification.message && (
                  <p style={styles.notificationMessage}>{notification.message}</p>
                )}

                <div style={styles.notificationTime}>
                  {new Date(notification.created_at).toLocaleDateString()} at{' '}
                  {new Date(notification.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              <div style={styles.notificationActions}>
                {!notification.is_read && (
                  <button
                    style={styles.actionBtn}
                    onClick={() => handleMarkAsRead(notification.id)}
                    title="Mark as read"
                  >
                    <CheckCircle size={16} />
                  </button>
                )}
                <button
                  style={{ ...styles.actionBtn, ...styles.actionBtnDanger }}
                  onClick={() => handleDelete(notification.id)}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
