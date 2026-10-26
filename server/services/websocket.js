// ==============================================================================
// PROJECT MASTER // ScaleX.io - Real-Time WebSocket Engine
// ==============================================================================
import { WebSocketServer, WebSocket } from 'ws';

let wss = null;
const clientSessions = new Map(); // ws -> { userId, userName }

export function initWebSocketServer(server) {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws) => {
    // Default session
    clientSessions.set(ws, { userId: null, userName: 'Anonymous' });

    ws.on('message', (raw) => {
      try {
        const payload = JSON.parse(raw);
        if (payload.type === 'IDENTIFY') {
          clientSessions.set(ws, {
            userId: payload.userId,
            userName: payload.userName
          });
          broadcastPresence();
        } else if (payload.type === 'TYPING') {
          broadcastToOthers(ws, {
            type: 'USER_TYPING',
            userId: payload.userId,
            channel: payload.channel,
            recipientId: payload.recipientId
          });
        }
      } catch (err) {
        console.error('[WebSocket] Error parsing client message:', err.message);
      }
    });

    ws.on('close', () => {
      clientSessions.delete(ws);
      broadcastPresence();
    });

    // Send connection ack
    ws.send(JSON.stringify({
      type: 'CONNECTED',
      timestamp: new Date().toISOString(),
      activeClients: clientSessions.size
    }));
  });

  console.log('⚡ [WebSocket] Real-time multiplexer ready for multiplayer sync.');
}

function broadcastPresence() {
  const activeUserIds = Array.from(clientSessions.values())
    .map(c => c.userId)
    .filter(Boolean);

  broadcast({
    type: 'PRESENCE_SYNC',
    activeUserIds: [...new Set(activeUserIds)],
    clientCount: clientSessions.size
  });
}

export function broadcast(event) {
  if (!wss) return;
  const messageStr = JSON.stringify(event);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });
}

export function broadcastToOthers(senderWs, event) {
  if (!wss) return;
  const messageStr = JSON.stringify(event);
  wss.clients.forEach(client => {
    if (client !== senderWs && client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });
}

export function notifyUser(userId, event) {
  if (!wss) return;
  const messageStr = JSON.stringify(event);
  wss.clients.forEach(client => {
    const session = clientSessions.get(client);
    if (session && session.userId === userId && client.readyState === WebSocket.OPEN) {
      client.send(messageStr);
    }
  });
}
