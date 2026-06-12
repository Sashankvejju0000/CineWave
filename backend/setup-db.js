#!/usr/bin/env node

/**
 * Database initialization and connection test script
 * Tests connection to Supabase and runs migrations
 */

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Required for Supabase
});

async function testConnection() {
  try {
    console.log('🔄 Testing database connection...');
    console.log(`📍 Database URL: ${process.env.DATABASE_URL?.split('@')[1] || 'Not configured'}`);
    
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    
    console.log('✅ Database connection successful!');
    console.log(`📅 Server time: ${result.rows[0].now}`);
    
    client.release();
    return true;
  } catch (err) {
    console.error('❌ Database connection failed!');
    console.error(`Error: ${err.message}`);
    return false;
  }
}

async function runMigrations() {
  try {
    console.log('\n🔄 Running database migrations...');
    
    const migrationFile = path.join(__dirname, '..', 'migrations', '002_complete_schema.sql');
    
    if (!fs.existsSync(migrationFile)) {
      console.warn('⚠️ Migration file not found:', migrationFile);
      return false;
    }
    
    const migrationSQL = fs.readFileSync(migrationFile, 'utf8');
    const client = await pool.connect();
    
    try {
      await client.query(migrationSQL);
      console.log('✅ Migrations completed successfully!');
      return true;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('❌ Migration failed!');
    console.error(`Error: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║        CineWave Database Setup & Connection Test           ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  const connected = await testConnection();
  
  if (!connected) {
    console.error('\n⚠️ Cannot proceed without database connection!');
    console.log('\n📝 Please check your Supabase credentials in .env file:');
    console.log('   - DATABASE_URL should be set to your Supabase PostgreSQL connection string');
    console.log('   - Format: postgres://user:password@host:port/database');
    pool.end();
    process.exit(1);
  }
  
  const migrated = await runMigrations();
  
  pool.end();
  
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  if (connected && migrated) {
    console.log('║              ✅ Database Setup Complete!                     ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    process.exit(0);
  } else {
    console.log('║              ❌ Database Setup Failed!                       ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  pool.end();
  process.exit(1);
});
