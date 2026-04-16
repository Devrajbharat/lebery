#!/bin/bash

# Library Management System - Complete Setup Script

echo "🚀 Library Management System - Setup Guide"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js is installed: $(node --version)"
echo ""

# Backend Setup
echo "📦 Setting up Backend..."
echo "========================"
cd server

echo "Installing dependencies..."
npm install

echo ""
echo "Creating .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ .env file created. Please update it with your MongoDB URI and other settings."
else
    echo "✅ .env file already exists."
fi

echo ""
echo "✅ Backend setup complete!"
echo ""

# Frontend Setup
echo "🎨 Setting up Frontend..."
echo "========================"
cd ../client

echo "Installing dependencies..."
npm install

echo ""
echo "Creating .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ .env file created."
else
    echo "✅ .env file already exists."
fi

echo ""
echo "✅ Frontend setup complete!"
echo ""

echo "=========================================="
echo "🎉 Setup Complete!"
echo "=========================================="
echo ""
echo "To start the application:"
echo ""
echo "1. Terminal 1 - Start Backend:"
echo "   cd server"
echo "   npm run dev"
echo ""
echo "2. Terminal 2 - Start Frontend:"
echo "   cd client"
echo "   npm start"
echo ""
echo "The application will open on http://localhost:3000"
echo ""
echo "No default users are created automatically."
echo "Create your first account through the signup page after the app starts."
