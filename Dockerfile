# Use Node.js official image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Build the React app
RUN npm run build

# Create logs and backups directories
RUN mkdir -p server/logs server/backups

# Expose port
EXPOSE 3001

# Start the server
CMD ["npm", "start"]