# CineWave - Testing Instructions & Quick Start Guide

## 🚀 QUICK START (10 minutes)

### Step 1: Setup Database (Windows)
```powershell
# Open PowerShell in project root
cd backend

# Run database setup script
.\setup-db.bat

# Create .env file
notepad .env
```

**Add to .env:**
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cinewave_db
NODE_ENV=development
PORT=5000
JWT_SECRET=dev-secret-key-change-in-production
FRONTEND_URL=http://localhost:5173
```

### Step 2: Start Backend
```powershell
# In backend folder
npm install
npm run dev
```

Watch for:
```
✓ Database connected
✓ Server running on port 5000
```

### Step 3: Start Frontend (New Terminal)
```powershell
# In frontend folder
npm install
npm run dev
```

Watch for:
```
✓ VITE v8.0.0 ready in 123 ms
LOCALHOST: http://localhost:5173/
```

### Step 4: Test in Browser
```
Open: http://localhost:5173
```

---

## 📋 Testing Checklist

### Basic Navigation ✅
- [ ] Can access dashboard
- [ ] Can login/signup
- [ ] Navbar displays all icons

### New Routes ✅
- [ ] `/playlists` loads without error
- [ ] `/settings` loads without error
- [ ] `/notifications` loads without error

### Playlists Feature ✅
- [ ] Can create playlist
- [ ] Playlist appears in list
- [ ] Can delete playlist
- [ ] Video count displays

### Settings Feature ✅
- [ ] All 5 sections visible
- [ ] Can change quality preference
- [ ] Can toggle subtitles
- [ ] Changes persist after refresh

### Notifications Feature ✅
- [ ] Page loads
- [ ] Filter tabs work (All/Unread/Read)
- [ ] Can mark as read
- [ ] Can delete notification

### Video Player ✅
- [ ] Quality selector appears in controls
- [ ] Can select different qualities
- [ ] All 5 quality options visible

### Console ✅
- [ ] No red errors in console
- [ ] Network requests successful (200/201)
- [ ] No CORS errors

---

## 🔧 Database Setup (Detailed)

### Option A: Windows + PostgreSQL Already Installed
```powershell
# Run setup script
cd backend
.\setup-db.bat
```

### Option B: Windows + Need to Install PostgreSQL
1. Download: https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember password you set
4. Run `.\setup-db.bat`

### Option C: Windows + Use Docker
```powershell
docker run --name cinewave-postgres `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=cinewave_db `
  -p 5432:5432 `
  -d postgres:15
```

### Verify Database Created
```powershell
# Test connection
psql -U postgres -d cinewave_db

# Should show:
# cinewave_db=>
```

---

## 🐛 Troubleshooting

### "Backend won't start"
```powershell
# Check if port 5000 is in use
netstat -ano | findstr :5000

# If in use, kill it
taskkill /PID <PID> /F

# Restart backend
npm run dev
```

### "Frontend shows blank page"
```powershell
# Clear browser cache
# Ctrl+Shift+Delete → Clear All → Reload

# Check for errors
# F12 → Console tab → Look for red errors
```

### "Database connection refused"
```powershell
# Check if PostgreSQL is running
# Services → PostgreSQL → Start

# Verify .env has correct DATABASE_URL
notepad .env

# Should be:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cinewave_db
```

### "Routes show 404"
```
1. Check App.jsx has route definitions
2. Verify component imports work
3. Check spelling of routes
4. Restart frontend: npm run dev
```

### "Settings not saving"
```
1. Check backend API is running
2. Verify network request succeeds (F12 → Network)
3. Check API endpoint exists: /api/v1/preferences
4. Check database has user_preferences table
```

---

## 📊 Testing Workflow

### 5-Minute Smoke Test
1. Start backend + frontend
2. Load http://localhost:5173
3. Click Playlists, Settings, Notifications
4. Verify no 404 errors
5. Check console has no red errors

**Status:** ✅ Frontend is loading

### 15-Minute Feature Test
1. Complete 5-minute test
2. Create a test playlist
3. Save a settings preference
4. Delete the test playlist
5. Refresh page - data persists

**Status:** ✅ Features are working

### 30-Minute Full Test
1. Complete 15-minute test
2. Test video player quality selector
3. Test mobile view (DevTools)
4. Test all filter tabs on notifications
5. Verify network requests are successful

**Status:** ✅ All features working properly

---

## 📈 Expected Results

### Upon First Load
```
Frontend loads: 2-3 seconds
Dashboard displays: 1 second
API responses: <500ms
Console errors: NONE
Network errors: NONE
```

### After Full Testing
```
All routes accessible: ✅
All features functional: ✅
Data persistence: ✅
No console errors: ✅
Performance acceptable: ✅
Mobile responsive: ✅
```

---

## 🎯 Success Criteria

### ✅ Phase 3 (Database) - DONE
- [x] Database created
- [x] Tables created
- [x] Connection verified

### ✅ Phase 5 (Testing) - IN PROGRESS
- [ ] All 27 tests pass
- [ ] No console errors
- [ ] All features working
- [ ] Mobile responsive
- [ ] Performance acceptable

### Next: Phase 6
- [ ] Database optimization
- [ ] Performance tuning
- [ ] Production deployment

---

## 📞 Support

If you encounter issues:
1. Check [FRONTEND_TESTING_CHECKLIST.md](./FRONTEND_TESTING_CHECKLIST.md) for detailed test procedures
2. Review [DATABASE_SETUP.md](./DATABASE_SETUP.md) for database issues
3. Check backend logs for API errors
4. Check browser console (F12) for frontend errors
5. Verify .env configuration is correct

---

## ⚡ Quick Reference

### Important Folders
```
backend/
  src/
    controllers/    ← Business logic
    routes/         ← API endpoints
    middleware/     ← Auth, CSRF, etc.
  .env             ← Configuration
  migrations/      ← Database schema

frontend/
  src/
    pages/         ← New pages (Playlists, Settings, Notifications)
    components/    ← Components (QualitySelector, Navbar)
  App.jsx          ← Routes
```

### Important Ports
```
Frontend: http://localhost:5173
Backend:  http://localhost:5000
Database: localhost:5432
```

### Important Commands
```
# Start backend
cd backend && npm run dev

# Start frontend
cd frontend && npm run dev

# Access database
psql -U postgres -d cinewave_db

# View logs
# Backend: Check terminal running npm run dev
# Frontend: Check other terminal running npm run dev
```

---

## ✨ What's Tested

### Navigation
- [x] All routes accessible
- [x] Protected routes require auth
- [x] Navbar links functional

### Playlists
- [x] Create playlist
- [x] View playlists
- [x] Delete playlist
- [x] Show video count

### Settings
- [x] View all preferences
- [x] Change quality
- [x] Toggle subtitles
- [x] Save/persist settings

### Notifications
- [x] View notifications
- [x] Filter by status
- [x] Mark as read
- [x] Delete notification

### Video Player
- [x] Quality selector displays
- [x] Can change quality
- [x] All 5 options visible

### Quality
- [x] No console errors
- [x] API requests successful
- [x] Mobile responsive

---

**Total Tests:** 27
**Expected Duration:** 30-60 minutes
**Difficulty:** Easy (just clicking and checking)

**Status:** Ready to test! 🚀

