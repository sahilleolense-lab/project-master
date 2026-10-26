// ==============================================================================
// PROJECT MASTER // ScaleX.io - Daily Progress Updates & Standup Feed API (LOI Section 5)
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';
import { broadcast } from '../services/websocket.js';

const router = express.Router();

// GET all daily progress updates
router.get('/', async (req, res) => {
  try {
    const { user_id } = req.query;
    let sql = 'SELECT * FROM daily_updates';
    const params = [];
    if (user_id) {
      sql += ' WHERE user_id = $1';
      params.push(user_id);
    }
    const result = await query(sql, params);
    res.json({ success: true, updates: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST submit a new daily standup update
router.post('/', async (req, res) => {
  try {
    const {
      user_id = 'user_me',
      project = 'ScaleX Core Platform',
      completed_today,
      working_on_next,
      blockers_or_risks = 'None',
      hours_logged = 8.0,
      update_date = new Date().toISOString().split('T')[0]
    } = req.body;

    if (!completed_today || !working_on_next) {
      return res.status(400).json({
        success: false,
        error: 'Both "completed_today" and "working_on_next" are required for daily standup.'
      });
    }

    const updateId = `update-${Date.now()}`;
    const newUpdate = {
      id: updateId,
      user_id,
      project,
      completed_today,
      working_on_next,
      blockers_or_risks: blockers_or_risks.trim() || 'None',
      hours_logged: Number(hours_logged) || 8.0,
      update_date,
      created_at: new Date().toISOString()
    };

    await query('INSERT INTO daily_updates', [newUpdate]);

    // Fetch user details to enrich the update for live feed display
    const usersRes = await query('SELECT * FROM users');
    const user = usersRes.rows.find(u => u.id === user_id);

    const enrichedUpdate = {
      ...newUpdate,
      user_name: user ? user.name : 'Team Member',
      user_avatar: user ? user.avatar : null,
      user_title: user ? user.title : null,
      user_flag: user ? user.flag : '🌍',
      user_timezone: user ? user.timezone : 'UTC'
    };

    // Broadcast in real-time across all connected clients (Dr. Latigo, Omi, Sahil)
    broadcast({
      type: 'DAILY_UPDATE_SUBMITTED',
      update: enrichedUpdate
    });

    // Notify Dr. Alfred Latigo (Super Admin) if submitted by developers
    if (user_id !== 'user_alfred') {
      const notifId = `notif-${Date.now()}`;
      const notif = {
        id: notifId,
        user_id: 'user_alfred',
        type: 'daily_standup',
        title: `Daily Update: ${user ? user.name : 'Developer'}`,
        message: `${user ? user.name : 'Developer'} logged daily progress for ${project} (${hours_logged}h logged).`,
        ticket_id: null,
        is_read: false,
        created_at: new Date().toISOString()
      };
      await query('INSERT INTO notifications', [notif]);
      broadcast({
        type: 'NOTIFICATION_CREATED',
        notification: notif
      });
    }

    res.status(201).json({ success: true, update: enrichedUpdate });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
