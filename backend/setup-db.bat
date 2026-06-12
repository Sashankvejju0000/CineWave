@echo off
REM CineWave Database Setup Script for Windows
REM This script helps set up PostgreSQL database

echo ======================================
echo CineWave Database Setup - Windows
echo ======================================
echo.

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: PostgreSQL is not installed or not in PATH
    echo Please install PostgreSQL from: https://www.postgresql.org/download/
    pause
    exit /b 1
)

echo [OK] PostgreSQL found
echo.

REM Database configuration
set DB_NAME=cinewave_db
set DB_USER=postgres
set DB_HOST=localhost

echo Database: %DB_NAME%
echo User: %DB_USER%
echo Host: %DB_HOST%
echo.

echo Creating database: %DB_NAME%
echo (You may be prompted for PostgreSQL password)
echo.

REM Create database
psql -U %DB_USER% -h %DB_HOST% -c "CREATE DATABASE %DB_NAME%;" 2>nul

if %errorlevel% equ 0 (
    echo [OK] Database created successfully
) else (
    echo [INFO] Database may already exist (this is OK)
)

echo.
echo ======================================
echo Setup Complete!
echo ======================================
echo.
echo Next steps:
echo 1. Update backend\.env with your DATABASE_URL
echo 2. Start backend: npm run dev
echo 3. Start frontend: npm run dev
echo.
echo Database Connection String:
echo postgresql://postgres:your_password@localhost:5432/cinewave_db
echo.
pause
