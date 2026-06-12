const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

// Global flag to track if we fell back to JSON file database
global.useJsonDb = false;

const dbFilePath = path.join(__dirname, '..', 'data', 'db.json');

// Ensure JSON file database directory exists
function ensureJsonDbFile() {
  const dir = path.dirname(dbFilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbFilePath)) {
    fs.writeFileSync(dbFilePath, JSON.stringify({
      users: [],
      profiles: [],
      audit_logs: [],
      videos: [],
      comments: [],
      likes: []
    }, null, 2));
  }
}

// Read JSON database helper
function readJsonDb() {
  ensureJsonDbFile();
  try {
    const data = fs.readFileSync(dbFilePath, 'utf8');
    const parsed = JSON.parse(data);
    if (!parsed.videos) parsed.videos = [];
    if (!parsed.comments) parsed.comments = [];
    if (!parsed.likes) parsed.likes = [];
    if (!parsed.watch_history) parsed.watch_history = [];
    if (!parsed.saved_videos) parsed.saved_videos = [];
    if (!parsed.subscriptions) parsed.subscriptions = [];
    return parsed;
  } catch (err) {
    console.error('Error reading JSON DB file:', err);
    return { users: [], profiles: [], audit_logs: [], videos: [], comments: [], likes: [], watch_history: [], saved_videos: [], subscriptions: [] };
  }
}

// Write JSON database helper
function writeJsonDb(data) {
  ensureJsonDbFile();
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing JSON DB file:', err);
  }
}

// PostgreSQL Pool setup
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 2000 // Quick timeout to failover fast to JSON in local dev
});

pool.on('error', (err) => {
  if (!global.useJsonDb) {
    console.error('Unexpected pool connection loss. Failover to JSON file database.');
    global.useJsonDb = true;
  }
});

// JSON DB SQL Query Simulating Mapper
function queryJsonDb(text, params) {
  const db = readJsonDb();
  const normalizedText = text.replace(/\s+/g, ' ').trim();

  // 1. CREATE TABLE / CREATE EXTENSION
  if (normalizedText.startsWith('CREATE TABLE') || normalizedText.startsWith('CREATE EXTENSION')) {
    return { rows: [], rowCount: 0 };
  }

  // 2. CHECK EMAIL OR USERNAME UNIQUE ON SIGNUP
  // SELECT id, email, username FROM users WHERE email = $1 OR username = $2
  if (normalizedText.includes('FROM users WHERE email = $1 OR username = $2')) {
    const emailToCheck = (params[0] || '').toLowerCase();
    const usernameToCheck = (params[1] || '').toLowerCase();
    const rows = db.users.filter(u => 
      u.email.toLowerCase() === emailToCheck || 
      u.username.toLowerCase() === usernameToCheck
    );
    return { rows, rowCount: rows.length };
  }

  // 3. INSERT USER
  // INSERT INTO users ... VALUES ... RETURNING ...
  if (normalizedText.startsWith('INSERT INTO users')) {
    const id = crypto.randomUUID();
    
    // Check if role is in the query (my updated authController.js query)
    const hasRole = normalizedText.includes('full_name, role, status');
    
    const newUser = {
      id,
      email: params[0],
      username: params[1],
      password_hash: params[2],
      full_name: params[3] || null,
      profile_image_url: null,
      bio: null,
      role: hasRole ? params[4] : 'user',
      status: 'pending',
      email_verified: false,
      verification_token: hasRole ? (params[5] || null) : (params[4] || null),
      failed_login_attempts: 0,
      lockout_until: null,
      last_login: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.users.push(newUser);
    writeJsonDb(db);
    return { rows: [newUser], rowCount: 1 };
  }

  // 4. INSERT PROFILE
  // INSERT INTO profiles
  if (normalizedText.startsWith('INSERT INTO profiles')) {
    const newProfile = {
      id: crypto.randomUUID(),
      user_id: params[0],
      subscriber_count: params[1] || 0,
      view_count: params[2] || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.profiles.push(newProfile);
    writeJsonDb(db);
    return { rows: [newProfile], rowCount: 1 };
  }

  // 5. INSERT AUDIT LOG
  if (normalizedText.startsWith('INSERT INTO audit_logs')) {
    const newLog = {
      id: crypto.randomUUID(),
      user_id: params[0],
      action: params[1],
      resource_type: params[2],
      resource_id: params[3],
      details: params[4],
      ip_address: params[5],
      created_at: new Date().toISOString()
    };
    db.audit_logs.push(newLog);
    writeJsonDb(db);
    return { rows: [newLog], rowCount: 1 };
  }

  // 6. QUERY BY VERIFICATION TOKEN
  // SELECT id, email, status FROM users WHERE verification_token = $1
  if (normalizedText.includes('WHERE verification_token = $1')) {
    const token = params[0];
    const rows = db.users.filter(u => u.verification_token === token);
    return { rows, rowCount: rows.length };
  }

  // 7. VERIFY USER EMAIL
  // UPDATE users SET email_verified = true, status = 'active', verification_token = null WHERE id = $1
  if (normalizedText.includes('email_verified = true') && normalizedText.includes('status = \'active\'')) {
    const userId = params[0];
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.email_verified = true;
      user.status = 'active';
      user.verification_token = null;
      user.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 8. QUERY USER BY EMAIL FOR LOGIN
  // SELECT * FROM users WHERE email = $1
  if (normalizedText.includes('FROM users WHERE email = $1')) {
    const email = (params[0] || '').toLowerCase();
    const rows = db.users.filter(u => u.email.toLowerCase() === email);
    return { rows, rowCount: rows.length };
  }

  // 9. LOG LOGIN ATTEMPT ERROR/LOCKOUT
  // UPDATE users SET failed_login_attempts = $1, lockout_until = $2 WHERE id = $3
  if (normalizedText.includes('failed_login_attempts = $1') && normalizedText.includes('lockout_until = $2')) {
    const attempts = params[0];
    const lockoutUntil = params[1] ? new Date(params[1]).toISOString() : null;
    const userId = params[2];
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.failed_login_attempts = attempts;
      user.lockout_until = lockoutUntil;
      user.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 10. RESET LOGIN FAILURES ON SUCCESS
  // UPDATE users SET failed_login_attempts = 0, lockout_until = null, last_login = NOW() WHERE id = $1
  if (normalizedText.includes('failed_login_attempts = 0') && normalizedText.includes('last_login = NOW()')) {
    const userId = params[0];
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.failed_login_attempts = 0;
      user.lockout_until = null;
      user.last_login = new Date().toISOString();
      user.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 11. FETCH MY USER (AUTH REQ)
  // SELECT id, email, username, role, status, email_verified FROM users WHERE id = $1
  if (normalizedText.includes('role, status, email_verified FROM users WHERE id = $1')) {
    const userId = params[0];
    const rows = db.users.filter(u => u.id === userId).map(u => ({
      id: u.id,
      email: u.email,
      username: u.username,
      role: u.role,
      status: u.status,
      email_verified: u.email_verified
    }));
    return { rows, rowCount: rows.length };
  }

  // 12. FETCH DETAILS & STATS
  // SELECT u.id, u.email ... FROM users u LEFT JOIN profiles p ... WHERE u.id = $1
  if (normalizedText.includes('FROM users u LEFT JOIN profiles p') && normalizedText.includes('WHERE u.id = $1')) {
    const userId = params[0];
    const user = db.users.find(u => u.id === userId);
    if (!user) return { rows: [], rowCount: 0 };

    let profile = db.profiles.find(p => p.user_id === userId);
    if (!profile) {
      profile = { subscriber_count: 0, view_count: 0 };
    }

    const merged = {
      id: user.id,
      email: user.email,
      username: user.username,
      full_name: user.full_name,
      profile_image_url: user.profile_image_url,
      bio: user.bio,
      role: user.role,
      status: user.status,
      email_verified: user.email_verified,
      created_at: user.created_at,
      subscriber_count: profile.subscriber_count,
      view_count: profile.view_count
    };
    return { rows: [merged], rowCount: 1 };
  }

  // 13. UPDATE PROFILE DETAILS (NAME/BIO)
  // UPDATE users SET full_name = COALESCE($1, full_name), bio = COALESCE($2, bio) WHERE id = $3
  if (normalizedText.includes('SET full_name = COALESCE') && normalizedText.includes('bio = COALESCE')) {
    const fullName = params[0];
    const bio = params[1];
    const userId = params[2];
    const user = db.users.find(u => u.id === userId);
    if (user) {
      if (fullName !== null && fullName !== undefined) user.full_name = fullName;
      if (bio !== null && bio !== undefined) user.bio = bio;
      user.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 14. DELETE USER ACCOUNT
  if (normalizedText.startsWith('DELETE FROM users WHERE id = $1')) {
    const userId = params[0];
    const index = db.users.findIndex(u => u.id === userId);
    if (index !== -1) {
      const deleted = db.users[index];
      db.users.splice(index, 1);
      db.profiles = db.profiles.filter(p => p.user_id !== userId);
      writeJsonDb(db);
      return { rows: [deleted], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 15. PROMOTE USER ROLE
  // UPDATE users SET role = $1 WHERE id = $2
  if (normalizedText.includes('SET role = $1') && normalizedText.includes('WHERE id = $2')) {
    const role = params[0];
    const userId = params[1];
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.role = role;
      user.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 16. UPDATE AVATAR
  // UPDATE users SET profile_image_url = $1 WHERE id = $2
  if (normalizedText.includes('SET profile_image_url = $1') && normalizedText.includes('WHERE id = $2')) {
    const url = params[0];
    const userId = params[1];
    const user = db.users.find(u => u.id === userId);
    if (user) {
      user.profile_image_url = url;
      user.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [user], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 17. GET METADATA PROFILES
  // SELECT id, user_id, subscriber_count, view_count FROM profiles WHERE user_id = $1
  if (normalizedText.includes('FROM profiles WHERE user_id = $1')) {
    const userId = params[0];
    const rows = db.profiles.filter(p => p.user_id === userId);
    return { rows, rowCount: rows.length };
  }

  // 18. UPDATE METADATA PROFILES
  // UPDATE profiles SET subscriber_count = COALESCE($1, subscriber_count), view_count = COALESCE($2, view_count) WHERE user_id = $3
  if (normalizedText.includes('UPDATE profiles SET') && normalizedText.includes('WHERE user_id = $3')) {
    const subs = params[0];
    const views = params[1];
    const userId = params[2];
    let profile = db.profiles.find(p => p.user_id === userId);
    if (profile) {
      if (subs !== null && subs !== undefined) profile.subscriber_count = subs;
      if (views !== null && views !== undefined) profile.view_count = views;
      profile.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [profile], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 19. INSERT VIDEO
  // INSERT INTO videos (title, description, video_url, thumbnail_url, category, uploader_id) VALUES ...
  if (normalizedText.startsWith('INSERT INTO videos')) {
    const newVideo = {
      id: crypto.randomUUID(),
      title: params[0],
      description: params[1] || null,
      video_url: params[2],
      thumbnail_url: params[3] || null,
      category: params[4] || 'Uncategorized',
      uploader_id: params[5],
      views: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.videos.push(newVideo);
    writeJsonDb(db);
    return { rows: [newVideo], rowCount: 1 };
  }

  // 10. GET ALL VIDEOS (with or without category)
  if (normalizedText.startsWith('SELECT v.*, u.username as uploader_name FROM videos v LEFT JOIN users u ON v.uploader_id = u.id')) {
    let result = db.videos.map(v => {
      const u = db.users.find(user => user.id === v.uploader_id);
      return { ...v, uploader_name: u ? u.username : 'Unknown' };
    });

    // Handle Search/Filter Query
    if (normalizedText.includes('WHERE 1=1')) {
      // Very basic manual parsing for the search case
      const qIndex = normalizedText.indexOf('ILIKE');
      const catIndex = normalizedText.indexOf('v.category =');
      
      let qVal = null;
      let catVal = null;

      // Map params
      if (qIndex !== -1 && catIndex !== -1) {
        qVal = params[0].replace(/%/g, '').toLowerCase();
        catVal = params[1];
      } else if (qIndex !== -1) {
        qVal = params[0].replace(/%/g, '').toLowerCase();
      } else if (catIndex !== -1) {
        catVal = params[0];
      }

      if (qVal) {
        result = result.filter(v => v.title.toLowerCase().includes(qVal));
      }
      if (catVal && catVal !== 'All') {
        result = result.filter(v => v.category === catVal);
      }

      // Sort
      if (normalizedText.includes('ORDER BY v.created_at ASC')) {
        result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      } else if (normalizedText.includes('ORDER BY v.views DESC')) {
        result.sort((a, b) => (b.views || 0) - (a.views || 0));
      } else {
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      }
    } else {
      // Normal Category Filter
      if (normalizedText.includes('WHERE v.category = $1')) {
        result = result.filter(v => v.category === params[0]);
      }
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return { rows: result, rowCount: result.length };
  }

  // 21. GET VIDEO BY ID
  // SELECT * FROM videos WHERE id = $1
  if (normalizedText.startsWith('SELECT * FROM videos WHERE id = $1')) {
    const rows = db.videos.filter(v => v.id === params[0]);
    return { rows, rowCount: rows.length };
  }

  // 22. INSERT COMMENT
  // INSERT INTO comments (video_id, user_id, content) VALUES ($1, $2, $3) RETURNING ...
  if (normalizedText.startsWith('INSERT INTO comments')) {
    const newComment = {
      id: crypto.randomUUID(),
      video_id: params[0],
      user_id: params[1],
      content: params[2],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    db.comments.push(newComment);
    writeJsonDb(db);
    return { rows: [newComment], rowCount: 1 };
  }

  // 23. GET COMMENTS FOR VIDEO
  // SELECT c.*, u.username as author_name, u.profile_image_url as author_avatar FROM comments c LEFT JOIN users u ... WHERE c.video_id = $1
  if (normalizedText.startsWith('SELECT c.*, u.username as author_name')) {
    let rows = db.comments.filter(c => c.video_id === params[0]).map(c => {
      const author = db.users.find(u => u.id === c.user_id);
      return { 
        ...c, 
        author_name: author ? author.username : 'Unknown',
        author_avatar: author ? author.profile_image_url : null
      };
    });
    rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows, rowCount: rows.length };
  }

  // 24. CHECK LIKE
  // SELECT * FROM likes WHERE video_id = $1 AND user_id = $2
  if (normalizedText.startsWith('SELECT * FROM likes WHERE video_id = $1 AND user_id = $2')) {
    const rows = db.likes.filter(l => l.video_id === params[0] && l.user_id === params[1]);
    return { rows, rowCount: rows.length };
  }

  // 25. COUNT LIKES
  // SELECT COUNT(*) as total FROM likes WHERE video_id = $1 AND is_like = true
  if (normalizedText.startsWith('SELECT COUNT(*) as total FROM likes WHERE video_id = $1 AND is_like = true')) {
    const total = db.likes.filter(l => l.video_id === params[0] && l.is_like === true).length;
    return { rows: [{ total: total.toString() }], rowCount: 1 };
  }

  // 26. INSERT OR UPDATE LIKE
  // INSERT INTO likes (video_id, user_id, is_like) VALUES ... ON CONFLICT ... UPDATE SET is_like = EXCLUDED.is_like
  if (normalizedText.startsWith('INSERT INTO likes')) {
    const video_id = params[0];
    const user_id = params[1];
    const is_like = params[2];
    
    let existing = db.likes.find(l => l.video_id === video_id && l.user_id === user_id);
    if (existing) {
      existing.is_like = is_like;
      existing.updated_at = new Date().toISOString();
      writeJsonDb(db);
      return { rows: [existing], rowCount: 1 };
    } else {
      const newLike = {
        video_id,
        user_id,
        is_like,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.likes.push(newLike);
      writeJsonDb(db);
      return { rows: [newLike], rowCount: 1 };
    }
  }

  // 27. DELETE LIKE
  // DELETE FROM likes WHERE video_id = $1 AND user_id = $2
  if (normalizedText.startsWith('DELETE FROM likes WHERE video_id = $1 AND user_id = $2')) {
    const index = db.likes.findIndex(l => l.video_id === params[0] && l.user_id === params[1]);
    if (index !== -1) {
      db.likes.splice(index, 1);
      writeJsonDb(db);
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 28. UPSERT WATCH HISTORY
  if (normalizedText.startsWith('INSERT INTO watch_history')) {
    const user_id = params[0];
    const video_id = params[1];
    const playback_position = params[2] || 0;
    let existing = db.watch_history.find(w => w.user_id === user_id && w.video_id === video_id);
    if (existing) {
      existing.last_watched_at = new Date().toISOString();
      if (playback_position !== undefined) {
        existing.playback_position = playback_position;
      }
    } else {
      db.watch_history.push({ user_id, video_id, playback_position, last_watched_at: new Date().toISOString() });
    }
    writeJsonDb(db);
    return { rows: [], rowCount: 1 };
  }

  // 29. GET WATCH HISTORY
  if (normalizedText.startsWith('SELECT v.*, wh.last_watched_at, wh.playback_position FROM watch_history wh JOIN videos v')) {
    const user_id = params[0];
    const history = db.watch_history.filter(w => w.user_id === user_id).sort((a, b) => new Date(b.last_watched_at) - new Date(a.last_watched_at));
    const rows = history.map(w => {
      const v = db.videos.find(vid => vid.id === w.video_id);
      return v ? { ...v, last_watched_at: w.last_watched_at, playback_position: w.playback_position || 0 } : null;
    }).filter(Boolean);
    return { rows, rowCount: rows.length };
  }

  // 29.5 CHECK WATCH HISTORY
  if (normalizedText.startsWith('SELECT playback_position FROM watch_history WHERE user_id = $1 AND video_id = $2')) {
    const historyItem = db.watch_history.find(w => w.user_id === params[0] && w.video_id === params[1]);
    if (historyItem) {
      return { rows: [{ playback_position: historyItem.playback_position || 0 }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 30. CHECK SAVED VIDEO
  if (normalizedText.startsWith('SELECT * FROM saved_videos WHERE user_id = $1 AND video_id = $2')) {
    const rows = db.saved_videos.filter(s => s.user_id === params[0] && s.video_id === params[1]);
    return { rows, rowCount: rows.length };
  }

  // 31. INSERT SAVED VIDEO
  if (normalizedText.startsWith('INSERT INTO saved_videos')) {
    db.saved_videos.push({ user_id: params[0], video_id: params[1], added_at: new Date().toISOString() });
    writeJsonDb(db);
    return { rows: [], rowCount: 1 };
  }

  // 32. DELETE SAVED VIDEO
  if (normalizedText.startsWith('DELETE FROM saved_videos WHERE user_id = $1 AND video_id = $2')) {
    const index = db.saved_videos.findIndex(s => s.user_id === params[0] && s.video_id === params[1]);
    if (index !== -1) {
      db.saved_videos.splice(index, 1);
      writeJsonDb(db);
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 33. GET SAVED VIDEOS
  if (normalizedText.startsWith('SELECT v.*, sv.added_at FROM saved_videos sv JOIN videos v')) {
    const user_id = params[0];
    const saved = db.saved_videos.filter(s => s.user_id === user_id).sort((a, b) => new Date(b.added_at) - new Date(a.added_at));
    const rows = saved.map(s => {
      const v = db.videos.find(vid => vid.id === s.video_id);
      return v ? { ...v, added_at: s.added_at } : null;
    }).filter(Boolean);
    return { rows, rowCount: rows.length };
  }

  // 34. CHECK SUBSCRIPTION
  if (normalizedText.startsWith('SELECT * FROM subscriptions WHERE subscriber_id = $1 AND creator_id = $2')) {
    const rows = db.subscriptions.filter(s => s.subscriber_id === params[0] && s.creator_id === params[1]);
    return { rows, rowCount: rows.length };
  }

  // 35. INSERT SUBSCRIPTION
  if (normalizedText.startsWith('INSERT INTO subscriptions')) {
    db.subscriptions.push({ subscriber_id: params[0], creator_id: params[1], created_at: new Date().toISOString() });
    writeJsonDb(db);
    return { rows: [], rowCount: 1 };
  }

  // 36. DELETE SUBSCRIPTION
  if (normalizedText.startsWith('DELETE FROM subscriptions WHERE subscriber_id = $1 AND creator_id = $2')) {
    const index = db.subscriptions.findIndex(s => s.subscriber_id === params[0] && s.creator_id === params[1]);
    if (index !== -1) {
      db.subscriptions.splice(index, 1);
      writeJsonDb(db);
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 37. GET CREATOR SUBSCRIBER COUNT
  if (normalizedText.startsWith('SELECT COUNT(*) as count FROM subscriptions WHERE creator_id = $1')) {
    const count = db.subscriptions.filter(s => s.creator_id === params[0]).length;
    return { rows: [{ count: count.toString() }], rowCount: 1 };
  }

  // 38. GET VIDEOS FROM SUBSCRIBED CREATORS
  if (normalizedText.startsWith('SELECT v.* FROM videos v JOIN subscriptions s')) {
    const subscriber_id = params[0];
    const subscribed_creator_ids = db.subscriptions.filter(s => s.subscriber_id === subscriber_id).map(s => s.creator_id);
    const rows = db.videos.filter(v => subscribed_creator_ids.includes(v.uploader_id)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { rows, rowCount: rows.length };
  }

  // Default fallback
  console.warn('Unhandled SQL query in JSON fallback simulator:', normalizedText);
  return { rows: [], rowCount: 0 };
}

// Helper query function
const query = async (text, params) => {
  const start = Date.now();
  if (global.useJsonDb) {
    const res = queryJsonDb(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log('[JSON-DB Fallback] Executed query in', duration, 'ms');
    }
    return res;
  }

  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log('Executed query', { text, duration, rows: res.rowCount });
    }
    return res;
  } catch (error) {
    console.warn('PostgreSQL query error. Falling back to local data/db.json...', error.message);
    global.useJsonDb = true;
    const res = queryJsonDb(text, params);
    const duration = Date.now() - start;
    console.log('[JSON-DB Fallback] Executed failover query in', duration, 'ms');
    return res;
  }
};

// Database Initialization helper to create schema
const initializeDatabase = async () => {
  try {
    // Check if Postgres is reachable
    const client = await pool.connect();
    client.release();
    
    // Enable UUID extension in postgres
    await query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
    await query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`);

    // Create Tables
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100),
        profile_image_url TEXT,
        bio TEXT,
        role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'creator', 'admin')),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended', 'deleted')),
        email_verified BOOLEAN DEFAULT FALSE,
        verification_token VARCHAR(255),
        failed_login_attempts INT DEFAULT 0,
        lockout_until TIMESTAMP,
        last_login TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
        subscriber_count INT DEFAULT 0,
        view_count BIGINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        action VARCHAR(100) NOT NULL,
        resource_type VARCHAR(50),
        resource_id UUID,
        details JSONB,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS videos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        video_url TEXT NOT NULL,
        thumbnail_url TEXT,
        category VARCHAR(100) DEFAULT 'Uncategorized',
        uploader_id UUID REFERENCES users(id) ON DELETE SET NULL,
        views BIGINT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS likes (
        video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        is_like BOOLEAN NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (video_id, user_id)
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS watch_history (
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
        playback_position INTEGER DEFAULT 0,
        last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, video_id)
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS saved_videos (
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        video_id UUID REFERENCES videos(id) ON DELETE CASCADE,
        added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, video_id)
      );
    `);

    await query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        subscriber_id UUID REFERENCES users(id) ON DELETE CASCADE,
        creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (subscriber_id, creator_id)
      );
    `);

    console.log('PostgreSQL database schemas verified/initialized.');
  } catch (error) {
    console.warn('\n======================================================');
    console.warn('WARNING: Could not connect to PostgreSQL server.');
    console.warn('Detail:', error.message);
    console.warn('Switching to local JSON-file Database: backend/data/db.json');
    console.warn('======================================================\n');
    global.useJsonDb = true;
    ensureJsonDbFile();
  }
};

module.exports = {
  pool,
  query,
  initializeDatabase
};
