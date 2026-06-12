# 🎯 Quick Testing Checklist

## ✅ Servers Status

- **Backend**: Running on `http://localhost:5000` ✅
- **Frontend**: Running on `http://localhost:5173` ✅

---

## 🌐 Test in Browser

### 1. Frontend Application
**URL**: http://localhost:5173

**What to test**:
- [ ] Page loads without errors
- [ ] Navigation works (navbar, links)
- [ ] Can see homepage/dashboard
- [ ] Responsive design works on different screen sizes

### 2. Backend API Test
**Basic test**: http://localhost:5000

Expected response: Server should respond (you'll see JSON or text response)

---

## 🔧 API Testing with cURL or Postman

### Test User Registration
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "TestPassword123!",
    "full_name": "Test User"
  }'
```

### Test User Login
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123!"
  }'
```

### Test Get All Users
```bash
curl http://localhost:5000/users
```

### Test Get User Profile
```bash
curl http://localhost:5000/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📝 Testing Log

**Date**: 2026-06-12
**Status**: Both servers operational

### Backend Test Results
- [ ] Server starts without errors
- [ ] Connects to database (JSON fallback active)
- [ ] Responds to API requests
- [ ] Authentication endpoints work
- [ ] Video routes work
- [ ] User routes work

### Frontend Test Results
- [ ] Page loads successfully
- [ ] No console errors
- [ ] Components render correctly
- [ ] Navigation between pages works
- [ ] Forms are interactive
- [ ] API calls work (if backend is connected)

---

## 🐛 Troubleshooting

### If Frontend Shows Blank Page
1. Check browser console for errors (F12)
2. Verify `frontend/.env` has correct API URL
3. Check if backend is running on port 5000
4. Try hard refresh (Ctrl+Shift+R)

### If Backend Doesn't Respond
1. Check if terminal shows "Server running on port 5000"
2. Verify port 5000 is not in use: `netstat -ano | findstr :5000`
3. Check `backend/.env` file is configured
4. Look for error messages in terminal

### Database Connection Issues
1. Currently using **JSON fallback database** (this is OK for testing)
2. To use Supabase, update `DATABASE_URL` in `backend/.env`
3. Run `node backend/setup-db.js` to test connection

---

## 📊 Sample Test Data

When using JSON database, test data is stored in:
```
backend/data/db.json
```

You can manually edit this file to add test data if needed.

---

## ✨ Next: Fix Supabase Connection

Once ready to connect to Supabase PostgreSQL:

1. **Get Direct Connection String**:
   - Supabase Dashboard → Settings → Database
   - Copy "Direct Connection" string (not pooler)

2. **Update .env**:
   ```
   DATABASE_URL=postgres://postgres:password@host:5432/postgres
   ```

3. **Test Connection**:
   ```bash
   cd backend
   node setup-db.js
   ```

4. **Restart Backend** to use real database:
   ```bash
   npm start
   ```

---

## 📞 Performance Tips

- **Frontend runs on port 5173** (Vite dev server - hot reload enabled)
- **Backend runs on port 5000** (Express.js API)
- Both can run simultaneously without conflicts
- JSON database is **fast for local testing** but **not persistent**
- Once Supabase connects, data will be **persistent and scalable**

---

**Last Updated**: 2026-06-12
**Tested By**: GitHub Copilot
**Status**: ✅ Ready for Testing
