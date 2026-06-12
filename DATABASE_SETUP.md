# CineWave Database Setup Instructions

## Prerequisites
- PostgreSQL 12 or higher installed
- Access to PostgreSQL command line (psql)
- Node.js backend running or accessible

## Option 1: Manual Database Setup (Windows/Linux/Mac)

### Step 1: Create Database
```bash
# Open PostgreSQL command line
psql -U postgres

# Create the database
CREATE DATABASE cinewave_db;

# Exit psql
\q
```

### Step 2: Verify Connection
```bash
psql -U postgres -d cinewave_db
```

You should see:
```
cinewave_db=>
```

## Option 2: Using Docker (Recommended)

### Step 1: Run PostgreSQL Container
```bash
docker run --name cinewave-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=cinewave_db \
  -p 5432:5432 \
  -d postgres:15
```

### Step 2: Verify Container
```bash
docker ps | grep cinewave-postgres
```

## Option 3: Using Database GUI Tools

### DBeaver (Free)
1. Download: https://dbeaver.io/
2. New Database Connection → PostgreSQL
3. Host: localhost, Port: 5432, Database: cinewave_db
4. Username: postgres, Password: postgres
5. Test Connection → Finish

### pgAdmin (Free)
1. Download: https://www.pgadmin.org/
2. Create new Server
3. Connection: localhost:5432
4. Username: postgres, Password: postgres
5. Create new database: cinewave_db

## Configure Backend

### Step 1: Create .env file
```bash
cd backend
cp .env.example .env
```

### Step 2: Update DATABASE_URL
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cinewave_db
NODE_ENV=development
PORT=5000
JWT_SECRET=your-secret-key-change-in-production
FRONTEND_URL=http://localhost:5173
```

### Step 3: Start Backend
```bash
cd backend
npm install
npm run dev
```

Check logs for:
```
✓ Database connected successfully
✓ Tables created
Server running on port 5000
```

## Verify Setup

### Check Tables Were Created
```bash
psql -U postgres -d cinewave_db -c "\dt"
```

Expected output:
```
             List of relations
 Schema |        Name         | Type  | Owner
--------+---------------------+-------+----------
 public | users               | table | postgres
 public | profiles            | table | postgres
 public | videos              | table | postgres
 public | comments            | table | postgres
 public | likes               | table | postgres
 public | watch_history       | table | postgres
 public | saved_videos        | table | postgres
 public | subscriptions       | table | postgres
 public | playlists           | table | postgres
 public | playlist_videos     | table | postgres
 public | user_preferences    | table | postgres
 public | notifications       | table | postgres
 public | content_reports     | table | postgres
 public | audit_logs          | table | postgres
```

### Test Database Connection
```bash
curl -X GET http://localhost:5000/ \
  -H "Content-Type: application/json"
```

Expected response:
```json
{
  "message": "CineWave API is running."
}
```

## Troubleshooting

### Error: "connection refused"
- PostgreSQL not running
- Wrong host/port
- Firewall blocking connection

**Fix:** Restart PostgreSQL service
```bash
# Linux
sudo systemctl restart postgresql

# macOS
brew services restart postgresql

# Windows
# Search "Services" → Find PostgreSQL → Click "Start"
```

### Error: "role postgres does not exist"
- PostgreSQL installation issue

**Fix:** Reinstall PostgreSQL or create user:
```bash
psql -U postgres -c "CREATE USER postgres WITH PASSWORD 'postgres';"
```

### Error: "EACCES: permission denied"
- Database file permission issue

**Fix:** Reset PostgreSQL data directory:
```bash
# Stop PostgreSQL
# Delete data directory
# Reinstall PostgreSQL
```

### Database Won't Connect After Restart
- Connection pool issue

**Fix:** Restart backend:
```bash
# Kill backend process
# npm run dev (restart)
```

## Useful PostgreSQL Commands

```bash
# List all databases
psql -U postgres -l

# Connect to database
psql -U postgres -d cinewave_db

# List all tables
\dt

# Describe table structure
\d users

# Show table row count
SELECT * FROM (SELECT tablename FROM pg_tables WHERE schemaname = 'public') AS tables;

# Clear all data (careful!)
TRUNCATE users CASCADE;

# Drop database
DROP DATABASE cinewave_db;

# Backup database
pg_dump -U postgres cinewave_db > backup.sql

# Restore database
psql -U postgres -d cinewave_db < backup.sql
```

## Auto-Migration on Startup

The backend will automatically:
1. Check if database exists
2. Create missing tables
3. Create missing indexes
4. Log status to console

**No manual migration needed!** Just start the backend:

```bash
npm run dev
```

Watch for success message:
```
✓ Database initialization complete
✓ All tables verified
✓ Ready for API requests
```

---

**Estimated Time:** 5-10 minutes  
**Difficulty:** Easy (most steps automated)  
**After Setup:** Proceed to testing phase

