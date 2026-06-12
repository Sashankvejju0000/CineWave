import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import EmailVerification from './pages/EmailVerification';
import VideoPlayer from './pages/VideoPlayer';
import UploadStudio from './pages/UploadStudio';
import MyLibrary from './pages/MyLibrary';
import CreatorProfile from './pages/CreatorProfile';
import Search from './pages/Search';
import MyPlaylists from './pages/MyPlaylists';
import Settings from './pages/Settings';
import Notifications from './pages/Notifications';

// Protected Route Wrapper Component
function ProtectedRoute({ children, requiredRole }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={styles.loaderWrapper}>
        <div className="spinner" style={{ width: '40px', height: '40px' }} />
        <span style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading session...</span>
      </div>
    );
  }

  if (!user) {
    // Redirect to login if user not authenticated
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div style={styles.loaderWrapper}>
        <div className="spinner" style={{ width: '40px', height: '40px' }} />
        <span style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading CineWave...</span>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public / Authenticated Dashboard */}
          <Route path="/" element={<Dashboard />} />
          
          {/* Auth forms */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Verification Callback */}
          <Route path="/verify-email" element={<EmailVerification />} />
          
          {/* Secured Profile Settings */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/library" 
            element={
              <ProtectedRoute>
                <MyLibrary />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/watch/:id" 
            element={
              <ProtectedRoute>
                <VideoPlayer />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/upload" 
            element={
              <ProtectedRoute requiredRole="creator">
                <UploadStudio />
              </ProtectedRoute>
            } 
          />

          <Route path="/search" element={<Search />} />
          <Route path="/creator/:username" element={<CreatorProfile />} />
          
          {/* Playlists */}
          <Route 
            path="/playlists" 
            element={
              <ProtectedRoute>
                <MyPlaylists />
              </ProtectedRoute>
            } 
          />
          
          {/* Settings */}
          <Route 
            path="/settings" 
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } 
          />
          
          {/* Notifications */}
          <Route 
            path="/notifications" 
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            } 
          />

          {/* Catch-all redirects to Dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

const styles = {
  loaderWrapper: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: 'var(--bg-app)',
    color: 'var(--text-primary)'
  }
};
