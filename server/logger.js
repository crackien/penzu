import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class DataLogger {
  constructor() {
    this.logsDir = path.join(__dirname, 'logs');
    this.backupDir = path.join(__dirname, 'backups');
    this.ensureDirectories();
  }

  async ensureDirectories() {
    try {
      await fs.mkdir(this.logsDir, { recursive: true });
      await fs.mkdir(this.backupDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create directories:', error);
    }
  }

  async logUserData(data) {
    try {
      const timestamp = new Date().toISOString();
      const logEntry = {
        id: this.generateId(),
        timestamp,
        ...data,
        serverTime: timestamp
      };

      // Save to daily log file
      const date = timestamp.split('T')[0];
      const logFile = path.join(this.logsDir, `user-data-${date}.json`);
      
      await this.appendToFile(logFile, logEntry);
      
      // Create backup every 10 entries
      await this.createBackupIfNeeded(date);
      
      return { success: true, id: logEntry.id };
    } catch (error) {
      console.error('Failed to log user data:', error);
      return { success: false, error: error.message };
    }
  }

  async appendToFile(filePath, data) {
    try {
      let existingData = [];
      
      // Try to read existing file
      try {
        const fileContent = await fs.readFile(filePath, 'utf8');
        existingData = JSON.parse(fileContent);
      } catch (error) {
        // File doesn't exist or is empty, start with empty array
      }
      
      existingData.push(data);
      
      // Write back to file
      await fs.writeFile(filePath, JSON.stringify(existingData, null, 2));
    } catch (error) {
      console.error('Failed to append to file:', error);
      throw error;
    }
  }

  async createBackupIfNeeded(date) {
    try {
      const logFile = path.join(this.logsDir, `user-data-${date}.json`);
      const backupFile = path.join(this.backupDir, `backup-user-data-${date}-${Date.now()}.json`);
      
      // Check if log file exists and has data
      try {
        const content = await fs.readFile(logFile, 'utf8');
        const data = JSON.parse(content);
        
        if (data.length % 10 === 0 && data.length > 0) {
          // Create backup every 10 entries
          await fs.copyFile(logFile, backupFile);
          console.log(`Backup created: ${backupFile}`);
        }
      } catch (error) {
        // File doesn't exist yet, skip backup
      }
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  }

  async getAllLogs() {
    try {
      const files = await fs.readdir(this.logsDir);
      const logFiles = files.filter(file => file.startsWith('user-data-') && file.endsWith('.json'));
      
      let allLogs = [];
      
      for (const file of logFiles) {
        try {
          const content = await fs.readFile(path.join(this.logsDir, file), 'utf8');
          const data = JSON.parse(content);
          allLogs = allLogs.concat(data);
        } catch (error) {
          console.error(`Failed to read ${file}:`, error);
        }
      }
      
      return allLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    } catch (error) {
      console.error('Failed to get all logs:', error);
      return [];
    }
  }

  async exportLogs(format = 'json') {
    try {
      const logs = await this.getAllLogs();
      const timestamp = new Date().toISOString().replace(/:/g, '-');
      
      if (format === 'json') {
        const exportFile = path.join(this.logsDir, `export-${timestamp}.json`);
        await fs.writeFile(exportFile, JSON.stringify(logs, null, 2));
        return exportFile;
      } else if (format === 'csv') {
        const exportFile = path.join(this.logsDir, `export-${timestamp}.csv`);
        const csv = this.convertToCSV(logs);
        await fs.writeFile(exportFile, csv);
        return exportFile;
      }
    } catch (error) {
      console.error('Failed to export logs:', error);
      throw error;
    }
  }

  convertToCSV(logs) {
    if (logs.length === 0) return '';
    
    const headers = Object.keys(logs[0]);
    const csvRows = [
      headers.join(','),
      ...logs.map(log => 
        headers.map(header => {
          const value = log[header] || '';
          return `"${String(value).replace(/"/g, '""')}"`;
        }).join(',')
      )
    ];
    
    return csvRows.join('\n');
  }

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  async clearLogs() {
    try {
      const files = await fs.readdir(this.logsDir);
      const logFiles = files.filter(file => file.startsWith('user-data-') && file.endsWith('.json'));
      
      for (const file of logFiles) {
        await fs.unlink(path.join(this.logsDir, file));
      }
      
      return { success: true, deleted: logFiles.length };
    } catch (error) {
      console.error('Failed to clear logs:', error);
      return { success: false, error: error.message };
    }
  }
}

export default DataLogger;