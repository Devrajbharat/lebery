@echo off
REM Library Management System - Windows Setup Script

echo.
echo 🚀 Library Management System - Setup Guide (Windows)
echo =========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js is installed: %%i
echo.

REM Backend Setup
echo 📦 Setting up Backend...
echo ========================================
cd server

echo Installing dependencies...
call npm install

echo.
echo Creating .env file...
if not exist .env (
    copy .env.example .env
    echo ✅ .env file created. Please update it with your MongoDB URI and other settings.
) else (
    echo ✅ .env file already exists.
)

echo.
echo ✅ Backend setup complete!
echo.

REM Frontend Setup
echo 🎨 Setting up Frontend...
echo ========================================
cd ..\client

echo Installing dependencies...
call npm install

echo.
echo Creating .env file...
if not exist .env (
    copy .env.example .env
    echo ✅ .env file created.
) else (
    echo ✅ .env file already exists.
)

echo.
echo ✅ Frontend setup complete!
echo.

echo =========================================
echo 🎉 Setup Complete!
echo =========================================
echo.
echo To start the application:
echo.
echo 1. Open Command Prompt 1 - Start Backend:
echo    cd server
echo    npm run dev
echo.
echo 2. Open Command Prompt 2 - Start Frontend:
echo    cd client
echo    npm start
echo.
echo The application will open on http://localhost:3000
echo.
echo Default Login (Teacher):
echo   Email: teacher@example.com
echo   Password: password123
echo.
echo Default Login (Student):
echo   Email: student@example.com
echo   Password: password123
echo.
pause
