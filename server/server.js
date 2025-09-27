import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import DataLogger from './logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 80; // Use port 80 for web traffic
const logger = new DataLogger();

// Trust proxy for production hosting
app.set('trust proxy', true);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));

// Logging endpoint
app.post('/api/log', async (req, res) => {
  try {
    const { email, password, timestamp, userAgent, url, sessionId } = req.body;
    
    const result = await logger.logUserData({
      email,
      password,
      timestamp,
      userAgent,
      url,
      sessionId,
      ip: req.ip || req.socket.remoteAddress
    });
    
    res.json(result);
  } catch (error) {
    console.error('Error logging data:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get all logs endpoint
app.get('/api/logs', async (_req, res) => {
  try {
    const logs = await logger.getAllLogs();
    res.json({ success: true, logs });
  } catch (error) {
    console.error('Error getting logs:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Export logs endpoint
app.get('/api/export/:format', async (req, res) => {
  try {
    const format = req.params.format;
    const filePath = await logger.exportLogs(format);
    
    res.download(filePath, (err) => {
      if (err) {
        console.error('Error downloading file:', err);
        res.status(500).json({ success: false, error: 'Download failed' });
      }
    });
  } catch (error) {
    console.error('Error exporting logs:', error);
    res.status(500).json({ success: false, error: 'Export failed' });
  }
});

// Clear logs endpoint
app.delete('/api/logs', async (_req, res) => {
  try {
    const result = await logger.clearLogs();
    res.json(result);
  } catch (error) {
    console.error('Error clearing logs:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Network: http://0.0.0.0:${PORT}`);
  console.log(`Logs will be saved to: ${path.join(__dirname, 'logs')}`);
  console.log(`Backups will be saved to: ${path.join(__dirname, 'backups')}`);
});

export default app;