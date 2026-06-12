#!/bin/bash
# CineWave Database Initialization Script
# This script sets up PostgreSQL database with all required tables

echo "======================================"
echo "CineWave Database Setup Script"
echo "======================================"
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "ERROR: PostgreSQL is not installed"
    echo "Please install PostgreSQL: https://www.postgresql.org/download/"
    exit 1
fi

echo "✓ PostgreSQL found"
echo ""

# Database configuration
DB_NAME="cinewave_db"
DB_USER="postgres"

# Prompt for password
echo "Enter PostgreSQL password (default: postgres):"
read -s DB_PASS
DB_PASS=${DB_PASS:-postgres}

echo ""
echo "Creating database: $DB_NAME"
echo ""

# Create database
PGPASSWORD=$DB_PASS psql -U $DB_USER -h localhost -c "CREATE DATABASE $DB_NAME;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✓ Database created successfully"
else
    echo "! Database may already exist (this is OK)"
fi

echo ""
echo "Creating tables..."
echo ""

# Run migration script
PGPASSWORD=$DB_PASS psql -U $DB_USER -h localhost -d $DB_NAME -f ./migrations/001_initial_schema.sql

if [ $? -eq 0 ]; then
    echo "✓ Tables created successfully"
else
    echo "! Tables may already exist (this is OK)"
fi

echo ""
echo "======================================"
echo "Setup Complete!"
echo "======================================"
echo ""
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo ""
echo "Next steps:"
echo "1. Update .env with: DATABASE_URL=postgresql://$DB_USER:****@localhost:5432/$DB_NAME"
echo "2. Start backend: npm run dev"
echo "3. Start frontend: npm run dev"
echo ""
