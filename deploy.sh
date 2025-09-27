#!/bin/bash

# Deployment script for the password logging app

echo "🚀 Starting deployment process..."

# Build the React app
echo "📦 Building React app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Build completed successfully"

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p server/logs
mkdir -p server/backups

# Set permissions for log directories
chmod 755 server/logs
chmod 755 server/backups

echo "✅ Directories created and permissions set"

# Start the server
echo "🖥️  Starting server..."
npm start

echo "🎉 Deployment completed!"
echo "🌐 App should be running on the configured port"
echo "📊 Logs will be saved to server/logs/"
echo "💾 Backups will be saved to server/backups/"