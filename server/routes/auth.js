// ==============================================================================
// PROJECT MASTER // ScaleX.io - Users & Persona Switcher Routes
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';
import { broadcast } from '../services/websocket.js';

const router = express.Router();

// GET all users
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM users');
    res.json({ success: true, users: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE / Invite new team member (Alfred Owner permission)
router.post('/', async (req, res) => {
  try {
    const { name, email, roleId, title } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'Name and email are required.' });
    }

    const userId = `user_${Date.now()}`;
    const newUser = {
      id: userId,
      name,
      email,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0284c7`,
      role_id: roleId || 'role_developer',
      title: title || 'Software Engineer',
      status: 'online',
      created_at: new Date().toISOString()
    };

    // Insert user into DB
    const result = await query('INSERT INTO users', [newUser]);

    // Broadcast user added
    broadcast({
      type: 'USER_JOINED',
      user: newUser
    });

    res.status(201).json({ success: true, user: newUser });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
