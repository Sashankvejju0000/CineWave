# CineWave Testing Guide - Phase 5

## Pre-Testing Checklist ✅

Before running tests, verify:
- [ ] Database is running and configured
- [ ] Backend `.env` file created with DATABASE_URL
- [ ] Backend dependencies installed: `npm install`
- [ ] Backend running: `npm run dev` (Port 5000)
- [ ] Frontend dependencies installed: `npm install`
- [ ] Frontend running: `npm run dev` (Port 5173)
- [ ] No console errors in either terminal
- [ ] Can access: http://localhost:5173

---

## Frontend Route Testing 🧪

### Test 1: Dashboard Route
**URL:** `http://localhost:5173/`
**Expected:** Dashboard page loads with video list
**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 2: Playlists Route
**URL:** `http://localhost:5173/playlists`
**Expected:** 
- Page loads (may require login)
- Empty state or playlist list displays
- Create playlist button visible
- Playlists icon in navbar is active

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 3: Settings Route
**URL:** `http://localhost:5173/settings`
**Expected:**
- Page loads (requires authentication)
- 5 sections visible: Playback, Subtitles, Content, Notifications
- All dropdowns and toggles functional
- Settings persist after save

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 4: Notifications Route
**URL:** `http://localhost:5173/notifications`
**Expected:**
- Page loads (requires authentication)
- Empty state displays if no notifications
- Bell icon in navbar visible
- Notification badge appears (if notifications exist)

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Navigation Testing 🧭

### Test 5: Navbar Links
**Steps:**
1. Look at navbar header
2. Find Playlists icon (List icon)
3. Click it → Should navigate to `/playlists`
4. Find Settings icon (Gear icon)
5. Click it → Should navigate to `/settings`
6. Find Notifications icon (Bell icon)
7. Click it → Should navigate to `/notifications`

**Expected:** All links navigate to correct pages
**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 6: Protected Routes (Login Redirect)
**Steps:**
1. Clear browser cookies/logout if logged in
2. Try to access `/playlists` directly
3. Should redirect to login page
4. After login, should redirect back to `/playlists`

**Expected:** Unauthorized users redirected to login
**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## MyPlaylists Page Testing 📋

### Test 7: Create Playlist
**Steps:**
1. Go to `/playlists`
2. Fill in "Playlist Name" field
3. (Optional) Fill in description
4. Click "Create Playlist" button

**Expected:**
- Success message appears
- New playlist appears in list
- Playlist name displays correctly
- Video count shows "0 videos"

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 8: View Playlist List
**Steps:**
1. Create 2-3 playlists
2. Check playlist grid displays all

**Expected:**
- Each playlist shows: Name, description, video count, view/delete buttons
- Grid layout responsive
- No layout errors

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 9: Delete Playlist
**Steps:**
1. Create a test playlist
2. Click "Delete" button
3. Confirm deletion if prompted

**Expected:**
- Confirmation dialog appears
- After confirmation, playlist removed from list
- Success message shows

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 10: Empty State
**Steps:**
1. Delete all playlists
2. Return to `/playlists`

**Expected:**
- Empty state message displays
- "Create Playlist" form still visible
- No errors in console

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Settings Page Testing ⚙️

### Test 11: Quality Preference
**Steps:**
1. Go to `/settings`
2. Find "Video Quality" dropdown
3. Select different quality (e.g., 720p)
4. Click Save (if save button present)
5. Refresh page

**Expected:**
- Quality dropdown has 5 options: 360p, 480p, 720p, 1080p, 4K
- Selection persists after refresh
- No errors in console

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 12: Subtitle Settings
**Steps:**
1. Find "Subtitles" section
2. Toggle "Enable Subtitles" ON
3. Select a language from dropdown
4. Toggle OFF

**Expected:**
- Language dropdown only shows when enabled
- Settings save correctly
- No validation errors

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 13: Content Language
**Steps:**
1. Find "Language" dropdown
2. Select different language
3. Save settings
4. Refresh page

**Expected:**
- Selection persists
- No UI breaks when language changes
- All sections still display correctly

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 14: Notification Toggle
**Steps:**
1. Find "Email Notifications" toggle
2. Toggle ON/OFF multiple times
3. Check if save works

**Expected:**
- Toggle responds to clicks
- State persists after refresh
- Success message when saved

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Notifications Page Testing 🔔

### Test 15: Notification Display
**Steps:**
1. Create test notifications (from API if needed)
2. Navigate to `/notifications`
3. Check notification list

**Expected:**
- Each notification shows: Icon, title, message, time, actions
- Notification types have correct icons (👍💬🔔🎬📧)
- Time displays in readable format

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 16: Filter Tabs
**Steps:**
1. On `/notifications` page
2. Look for filter tabs: All, Unread, Read
3. Click each tab

**Expected:**
- All tab shows all notifications
- Unread tab shows only unread items
- Read tab shows only read items
- Count badges update correctly

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 17: Mark as Read
**Steps:**
1. Filter to "Unread" tab
2. Click checkmark icon on notification
3. Verify it moves to "Read" tab

**Expected:**
- Notification marked as read
- Unread count decreases
- Notification appears in "Read" tab
- UI updates without page refresh

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 18: Delete Notification
**Steps:**
1. Find any notification
2. Click trash/delete icon
3. Confirm deletion

**Expected:**
- Notification removed from list
- Count updates
- Success message appears

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 19: Empty State
**Steps:**
1. Delete all notifications
2. Refresh page

**Expected:**
- Empty state message displays
- Mail icon shows
- Message says "You're all caught up!"

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Video Player Quality Testing 🎬

### Test 20: Quality Selector Component
**Steps:**
1. Go to any video (e.g., `/watch/:id`)
2. Look for settings icon in player controls
3. Find quality dropdown (should show 5 options)
4. Click different quality options

**Expected:**
- Quality selector appears in controls
- 5 options visible: 360p (500k), 480p (1m), 720p (2.5m), 1080p (5m), 4K (15m)
- Checkmark shows selected quality
- Can switch qualities without errors

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 21: Quality Persistence
**Steps:**
1. Select quality 720p in video player
2. Close video player
3. Open same video again

**Expected:**
- Selected quality persists (if saved to preferences)
- Player loads with last selected quality
- No playback errors

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Console Error Testing 🔍

### Test 22: No Console Errors
**Steps:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Visit all new routes: `/playlists`, `/settings`, `/notifications`
4. Perform all actions above

**Expected:**
- No RED ERROR messages in console
- Only yellow WARNINGS acceptable (React dev mode)
- No 404 errors for resources
- Network requests show 200/201 status

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 23: Network Requests
**Steps:**
1. Open DevTools Network tab
2. Visit `/playlists`
3. Create a playlist
4. Check network requests

**Expected:**
- API request to `POST /api/v1/playlists` shows 201/200
- Request/response data looks correct
- No blocked CORS requests
- All responses under 1 second

**Status:** [ ] Pass / / Fail
**Notes:** ___________________

---

## Performance Testing ⚡

### Test 24: Page Load Time
**Steps:**
1. Open DevTools Lighthouse tab (or Performance)
2. Go to `/playlists`
3. Wait for page to fully load
4. Check metrics

**Expected:**
- First Paint < 1 second
- Largest Contentful Paint < 2 seconds
- No layout shifts
- Interactive page in < 3 seconds

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 25: No Memory Leaks
**Steps:**
1. Open `/playlists`
2. Create 5 playlists
3. Delete 5 playlists
4. Repeat 3 times
5. Watch memory in DevTools

**Expected:**
- Memory usage stable
- No continuous growth
- Garbage collection working

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Responsive Design Testing 📱

### Test 26: Mobile View
**Steps:**
1. Open DevTools (F12)
2. Toggle Device Toolbar (Ctrl+Shift+M)
3. Select iPhone 12 or similar
4. Visit all new routes

**Expected:**
- Layout responsive on mobile
- No horizontal scrollbar
- Buttons clickable (not too small)
- Text readable
- Navigation accessible

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

### Test 27: Tablet View
**Steps:**
1. Select iPad or Tablet view
2. Check all pages

**Expected:**
- Layout adapts to tablet width
- Grid columns adjust
- Touch-friendly interface

**Status:** [ ] Pass / [ ] Fail
**Notes:** ___________________

---

## Summary Report

### Results Overview
- **Total Tests:** 27
- **Passed:** ___/27
- **Failed:** ___/27
- **Blocked:** ___/27

### Critical Issues Found
1. _______________
2. _______________
3. _______________

### Minor Issues Found
1. _______________
2. _______________
3. _______________

### Recommendations
- [ ] Fix critical issues before deployment
- [ ] Schedule follow-up testing
- [ ] Performance optimization
- [ ] Accessibility audit

---

## Testing Commands

### Quick Test (5 min)
```bash
# Test 1-4 (Route loading)
# Test 5-6 (Navigation)
# Test 22 (Console errors)
```

### Full Test (30 min)
```bash
# All tests except performance/responsive
```

### Extended Test (1 hour)
```bash
# All 27 tests
```

---

## Debugging Tips

### If Test Fails:
1. Check browser console for errors
2. Check network tab for failed requests
3. Verify backend is running
4. Verify API endpoints exist
5. Check .env variables are set
6. Restart backend/frontend if needed

### Common Issues:

**Routes not found (404):**
- Verify route exists in App.jsx
- Check import statement
- Verify spelling matches

**Data not persisting:**
- Verify backend API working
- Check localStorage in DevTools
- Verify DATABASE_URL configured

**Navigation doesn't work:**
- Check link `to` prop spelling
- Verify Router wrapping component
- Check React Router version

**Styles look wrong:**
- Check CSS variables defined
- Verify color scheme applied
- Check responsive breakpoints

---

## Next Steps After Testing

If all tests pass ✅:
1. Proceed to Phase 6 (Database Migration)
2. Run full backend API tests
3. Deploy to staging environment
4. Perform user acceptance testing

If tests fail ❌:
1. Document failures with screenshots
2. Create issues for each failure
3. Prioritize by severity
4. Create PR to fix issues
5. Re-run tests

---

**Expected Testing Time:** 30-60 minutes  
**Difficulty Level:** Easy  
**Next Phase:** Database Optimization or Production Deployment

