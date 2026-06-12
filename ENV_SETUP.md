# CineWave Environment Configuration Guide

## Backend Setup

### Required Environment Variables

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/cinewave_db
JWT_SECRET=your-secret-key-change-in-production
FRONTEND_URL=http://localhost:5173
```

### Optional Configuration

```env
# File Upload
UPLOAD_DIR=./public/uploads
MAX_FILE_SIZE=137438953472

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# CDN
CDN_URL=https://cdn.example.com
CDN_BUCKET=cinewave-videos

# Security
CORS_ORIGIN=http://localhost:5173
CSRF_PROTECTION=true
HELMET_ENABLED=true

# Logging
LOG_LEVEL=debug
```

## Database Setup

CineWave uses PostgreSQL as primary database with JSON file fallback for development.

### Required Tables

The application automatically creates these tables:

- `users` - User accounts and authentication
- `profiles` - User profile information
- `videos` - Video metadata
- `playlists` - User playlists
- `playlist_videos` - Playlist contents
- `comments` - Video comments
- `likes` - Likes and dislikes
- `watch_history` - User watch history
- `saved_videos` - Saved video collection
- `subscriptions` - Creator subscriptions
- `notifications` - User notifications
- `user_preferences` - User settings
- `content_reports` - Content moderation reports
- `audit_logs` - System activity logs

### Database Initialization

```bash
# Install PostgreSQL
# Create database
createdb cinewave_db

# Set DATABASE_URL in .env
# Start backend (tables auto-created)
npm run dev
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Access at: http://localhost:5173

## Key Features Implemented

✅ Video playback and streaming
✅ User authentication (JWT + Refresh tokens)
✅ Video upload and management
✅ Quality selection (360p-4K)
✅ User preferences and settings
✅ Playlist management
✅ Watch history & resume playback
✅ Comments and likes
✅ Creator tools and analytics
✅ Subscriptions
✅ Content moderation
✅ Notifications system
✅ Email verification

## Business Rules Enforced

- Max video length: 12 hours
- Max file size: 128GB
- Supported formats: MP4, MOV, AVI, WebM, MKV
- Minimum quality: 720p
- Age restriction: 13+
- Monetization threshold: 1000 subscribers
- Content review period: 24 hours
- Max daily uploads: 100
- Max playlists: 100
- Storage limit: 50GB per user

## API Endpoints

### Authentication
- POST /api/v1/auth/signup
- POST /api/v1/auth/login
- POST /api/v1/auth/logout
- POST /api/v1/auth/refresh-token

### Videos
- GET /api/v1/videos
- POST /api/v1/videos (create)
- GET /api/v1/videos/:id
- PUT /api/v1/videos/:id
- DELETE /api/v1/videos/:id
- GET /api/v1/videos/search?q=...

### Playlists
- GET /api/v1/playlists
- POST /api/v1/playlists (create)
- GET /api/v1/playlists/:playlistId
- POST /api/v1/playlists/:playlistId/videos (add video)
- DELETE /api/v1/playlists/:playlistId/videos/:videoId
- PUT /api/v1/playlists/:playlistId
- DELETE /api/v1/playlists/:playlistId

### User Preferences
- GET /api/v1/preferences
- PUT /api/v1/preferences
- GET /api/v1/preferences/options/quality
- GET /api/v1/preferences/options/languages

### Notifications
- GET /api/v1/notifications
- GET /api/v1/notifications/unread/count
- PUT /api/v1/notifications/:id/read
- DELETE /api/v1/notifications/:id

### Moderation
- POST /api/v1/moderation/report
- GET /api/v1/moderation/reports
- PUT /api/v1/moderation/reports/:reportId
- POST /api/v1/moderation/remove-content
- POST /api/v1/moderation/suspend-user
- GET /api/v1/moderation/dashboard

## Development Commands

```bash
# Backend
npm install          # Install dependencies
npm run dev         # Start development server
npm test            # Run tests
npm run build       # Build for production

# Frontend
npm install         # Install dependencies
npm run dev         # Start dev server
npm run build       # Build for production
npm run lint        # Lint code
npm run preview     # Preview production build
```

## Troubleshooting

**Database Connection Error**
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

**CORS Errors**
- Verify FRONTEND_URL matches client origin
- Check CORS_ORIGIN in backend config

**File Upload Issues**
- Ensure upload directory exists
- Check file size limits
- Verify write permissions

**Authentication Issues**
- Clear browser cookies
- Check JWT_SECRET is set
- Verify token hasn't expired

