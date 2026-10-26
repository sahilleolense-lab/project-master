// ==============================================================================
// PROJECT MASTER // ScaleX.io - Core Server & Real-Time Gateway
// ==============================================================================
import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import { initDb, getDatabaseStatus } from './db/db.js';
import { initWebSocketServer } from './services/websocket.js';

import authRoutes from './routes/auth.js';
import rolesRoutes from './routes/roles.js';
import ticketsRoutes from './routes/tickets.js';
import workloadsRoutes from './routes/workloads.js';
import messagesRoutes from './routes/messages.js';
import notificationsRoutes from './routes/notifications.js';
import dailyUpdatesRoutes from './routes/dailyUpdates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/users', authRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/workloads', workloadsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/daily-updates', dailyUpdatesRoutes);

// Health & System Telemetry
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'ScaleX Project Master',
    version: '2.4.0',
    timestamp: new Date().toISOString(),
    database: getDatabaseStatus()
  });
});

// Serve Frontend Client SPA
const clientPath = path.join(__dirname, '../client');
app.use(express.static(clientPath));

// Fallback for SPA routing
app.use((req, res) => {
  res.sendFile(path.join(clientPath, 'index.html'));
});

// Port configuration
const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    console.log('🚀 [ScaleX Project Master] Bootstrapping enterprise backend...');
    
    // Initialize PostgreSQL / Dual-Engine Database
    await initDb();

    // Initialize Real-Time WebSocket Multiplexer
    initWebSocketServer(server);

    // Start HTTP & WS Server
    server.listen(PORT, () => {
      console.log(`================================================================`);
      console.log(`⚡ PROJECT MASTER // ScaleX.io is live and operational!`);
      console.log(`🌐 Web UI:         http://localhost:${PORT}`);
      console.log(`📡 WebSocket API:  ws://localhost:${PORT}`);
      console.log(`🛡️ Team Config:    Dr. Alfred Latigo (Owner), Omkar Tillu (Lead Dev), Sahil Kargutkar (Full-Stack & QA)`);
      console.log(`================================================================`);
    });
  } catch (err) {
    console.error('❌ [Bootstrap Error] Fatal server crash:', err);
    process.exit(1);
  }
}

bootstrap();
