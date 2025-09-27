#!/bin/bash

# Production startup script for laptop hosting

echo "🚀 Starting production server..."

# Check if running as root (needed for port 80)
if [ "$EUID" -ne 0 ]; then
    echo "⚠️  Note: Running on port 3001 (not 80)"
    echo "💡 To use port 80, run: sudo ./start-production.sh"
    PORT=3001
else
    echo "✅ Running on port 80 (web standard)"
    PORT=80
fi

# Create directories
mkdir -p server/logs server/backups

# Set environment variables
export NODE_ENV=production
export PORT=$PORT

# Build and start
echo "📦 Building application..."
npm run build

echo "🖥️  Starting server on port $PORT..."
echo "🌐 Access at:"
echo "   Local: http://localhost:$PORT"
echo "   Network: http://$(hostname -I | awk '{print $1}'):$PORT"
echo ""
echo "📊 Logs: server/logs/"
echo "💾 Backups: server/backups/"
echo ""
echo "🛑 Press Ctrl+C to stop"

npm start