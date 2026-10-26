// ==============================================================================
// PROJECT MASTER // ScaleX.io - Real-Time Instant Messaging (IM) API
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';
import { broadcast } from '../services/websocket.js';
import { sendMentionEmail } from '../services/emailService.js';

const router = express.Router();

// GET messages
router.get('/', async (req, res) => {
  try {
    const { channel, user1, user2, ticket_id } = req.query;

    let result;
    if (channel) {
      result = await query('SELECT * FROM messages WHERE channel = $1', [channel]);
    } else if (user1 && user2) {
      result = await query('SELECT * FROM messages WHERE (sender_id = $1 AND recipient_id = $2) OR (sender_id = $2 AND recipient_id = $1)', [user1, user2]);
    } else if (ticket_id) {
      result = await query('SELECT * FROM messages WHERE ticket_id = $1', [ticket_id]);
    } else {
      result = await query('SELECT * FROM messages WHERE channel = $1', ['engineering']);
    }

    res.json({ success: true, messages: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST message (Channel, DM or Ticket Thread)
router.post('/', async (req, res) => {
  try {
    const { channel, recipient_id, ticket_id, content } = req.body;
    const sender_id = req.headers['x-user-id'] || req.body.sender_id || 'user_me';

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, error: 'Message content is required.' });
    }

    const msgId = `msg-${Date.now()}`;
    const newMsg = {
      id: msgId,
      channel: channel || null,
      sender_id,
      recipient_id: recipient_id || null,
      ticket_id: ticket_id || null,
      content: content.trim(),
      created_at: new Date().toISOString()
    };

    await query('INSERT INTO messages', [newMsg]);

    // Fetch sender info
    const usersRes = await query('SELECT * FROM users');
    const users = usersRes.rows;
    const sender = users.find(u => u.id === sender_id) || { name: 'Teammate', avatar: null, title: 'Engineer' };

    const clientMsg = {
      ...newMsg,
      sender_name: sender.name,
      sender_avatar: sender.avatar,
      sender_title: sender.title
    };

    // Broadcast in real-time
    broadcast({
      type: 'NEW_MESSAGE',
      message: clientMsg
    });

    // Check for @mentions (e.g. @Alfred, @Omi, @Me, @Sahil)
    const mentions = content.match(/@(\w+)/g) || [];
    for (const mention of mentions) {
      const targetName = mention.replace('@', '').toLowerCase();
      const matchedUser = users.find(u => 
        u.name.toLowerCase().includes(targetName) && u.id !== sender_id
      );

      if (matchedUser) {
        const notif = {
          id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          user_id: matchedUser.id,
          type: 'mention',
          title: `Mentioned in ${channel ? '#' + channel : 'Chat'}`,
          message: `${sender.name}: "${content.length > 80 ? content.slice(0, 80) + '...' : content}"`,
          ticket_id: ticket_id || null,
          is_read: false,
          created_at: new Date().toISOString()
        };

        await query('INSERT INTO notifications', [notif]);
        broadcast({ type: 'NOTIFICATION_CREATED', notification: notif });

        // Trigger transactional mention email
        sendMentionEmail({
          mentionedUser: matchedUser,
          author: sender,
          contextType: channel ? 'channel' : 'direct',
          contextTitle: channel ? `#${channel}` : 'direct chat',
          textContent: content
        }).catch(e => console.error('[Mention Email Error]', e.message));
      }
    }

    res.status(201).json({ success: true, message: clientMsg });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
