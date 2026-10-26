// ==============================================================================
// PROJECT MASTER // ScaleX.io - Notifications & Live Email Sandbox Routes
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';

const router = express.Router();

// GET notifications for specific user
router.get('/', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.user_id || 'user_me';
    const result = await query('SELECT * FROM notifications WHERE user_id = $1', [userId]);
    res.json({ success: true, notifications: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// MARK ALL notifications as read
router.post('/mark-all-read', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.body.user_id || 'user_me';
    await query('UPDATE notifications SET is_read = true', [userId]);
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET all dispatched emails for the Live Email Sandbox Studio
router.get('/emails', async (req, res) => {
  try {
    const result = await query('SELECT * FROM email_logs');
    res.json({ success: true, emails: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
