const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const profileRoutes = require('./routes/profileRoutes');
const videoRoutes = require('./routes/videoRoutes');
const interactionRoutes = require('./routes/interactionRoutes');
const libraryRoutes = require('./routes/libraryRoutes');
const creatorRoutes = require('./routes/creatorRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const playlistRoutes = require('./routes/playlistRoutes');
const preferencesRoutes = require('./routes/preferencesRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const moderationRoutes = require('./routes/moderationRoutes');
const { csrfSynchronisedProtection } = require('./middleware/csrfMiddleware');

const app = express();

// Configure CORS to support secure cookie transfer
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Security headers
app.use(helmet());

// Serve profile uploads statically
// e.g. request /uploads/avatars/abc.webp retrieves public/uploads/avatars/abc.webp
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', csrfSynchronisedProtection, userRoutes);
app.use('/api/v1/profiles', csrfSynchronisedProtection, profileRoutes);
app.use('/api/v1/videos', csrfSynchronisedProtection, videoRoutes);
app.use('/api/v1', csrfSynchronisedProtection, interactionRoutes);
app.use('/api/v1/library', csrfSynchronisedProtection, libraryRoutes);
app.use('/api/v1/playlists', csrfSynchronisedProtection, playlistRoutes);
app.use('/api/v1/preferences', csrfSynchronisedProtection, preferencesRoutes);
app.use('/api/v1/notifications', csrfSynchronisedProtection, notificationRoutes);
app.use('/api/v1/creators', csrfSynchronisedProtection, creatorRoutes);
app.use('/api/v1/analytics', csrfSynchronisedProtection, analyticsRoutes);
app.use('/api/v1/moderation', csrfSynchronisedProtection, moderationRoutes);

// Base health check
app.get('/', (req, res) => {
  res.json({ message: 'CineWave API is running.' });
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  
  if (err.name === 'MulterError') {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  
  res.status(err.status || 500).json({
    error: err.message || 'An unexpected error occurred on the server.'
  });
});

module.exports = app;
