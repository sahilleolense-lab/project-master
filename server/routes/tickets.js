// ==============================================================================
// PROJECT MASTER // ScaleX.io - Real-Time Tickets & Agile Workflow API
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';
import { broadcast } from '../services/websocket.js';
import { sendTicketAssignedEmail, sendStatusChangeEmail } from '../services/emailService.js';

const router = express.Router();

// GET all tickets
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM tickets');
    res.json({ success: true, tickets: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET ticket by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM tickets WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Ticket not found.' });
    }
    res.json({ success: true, ticket: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE new ticket
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      status = 'backlog',
      priority = 'medium',
      component = 'backend',
      project_id = 'scalex_core',
      assignee_id = 'user_me',
      reporter_id = 'user_alfred',
      story_points = 3,
      estimated_hours = 8.0,
      due_date = null,
      subtasks = []
    } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, error: 'Ticket title is required.' });
    }

    // Generate Key e.g. MAS-109
    const allTickets = await query('SELECT * FROM tickets');
    const nextNum = 100 + allTickets.rows.length + 1;
    const ticketId = `MAS-${nextNum}`;

    const newTicket = {
      id: ticketId,
      title,
      description: description || '',
      status,
      priority,
      component,
      project_id,
      assignee_id,
      reporter_id,
      story_points: Number(story_points),
      estimated_hours: Number(estimated_hours),
      remaining_hours: Number(estimated_hours),
      logged_hours: 0.0,
      due_date: due_date || null,
      subtasks_json: JSON.stringify(subtasks),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    await query('INSERT INTO tickets', [newTicket]);

    // Format for client response with assignee data
    const users = await query('SELECT * FROM users');
    const assignee = users.rows.find(u => u.id === assignee_id);
    const reporter = users.rows.find(u => u.id === reporter_id);

    const clientTicket = {
      ...newTicket,
      assignee_name: assignee ? assignee.name : null,
      assignee_avatar: assignee ? assignee.avatar : null,
      assignee_title: assignee ? assignee.title : null,
      reporter_name: reporter ? reporter.name : null,
      subtasks
    };

    // Broadcast ticket creation to all active sessions in real-time
    broadcast({
      type: 'TICKET_CREATED',
      ticket: clientTicket
    });

    // Create in-app notification for assignee
    if (assignee_id) {
      const notif = {
        id: `notif-${Date.now()}`,
        user_id: assignee_id,
        type: 'assignment',
        title: `Assigned: ${ticketId}`,
        message: `${reporter ? reporter.name : 'Team'} assigned you to "${title}"`,
        ticket_id: ticketId,
        is_read: false,
        created_at: new Date().toISOString()
      };
      await query('INSERT INTO notifications', [notif]);
      broadcast({ type: 'NOTIFICATION_CREATED', notification: notif });

      // Trigger transactional assignment email
      if (assignee) {
        sendTicketAssignedEmail({
          user: assignee,
          ticket: clientTicket,
          assignedBy: reporter
        }).catch(e => console.error('[Email Error]', e.message));
      }
    }

    console.log(`🎫 [Ticket Created] ${ticketId}: ${title}`);
    res.status(201).json({ success: true, ticket: clientTicket });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE ticket (status transition, time logging, estimates, subtasks)
router.put('/:id', async (req, res) => {
  try {
    const ticketId = req.params.id;
    const updates = req.body;
    const authorUserId = req.headers['x-user-id'] || 'user_me';

    // Fetch existing ticket
    const existingRes = await query('SELECT * FROM tickets WHERE id = $1', [ticketId]);
    if (existingRes.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Ticket not found.' });
    }
    const currentTicket = existingRes.rows[0];

    // Check if status changed
    const statusChanged = updates.status && updates.status !== currentTicket.status;
    const oldStatus = currentTicket.status;

    // Check if time logged changed
    if (updates.log_hours) {
      const addHours = Number(updates.log_hours);
      updates.logged_hours = (Number(currentTicket.logged_hours) || 0) + addHours;
      updates.remaining_hours = Math.max(0, (Number(currentTicket.estimated_hours) || 0) - updates.logged_hours);
      delete updates.log_hours;
    }

    // Update in DB
    const updateRes = await query('UPDATE tickets', [ticketId, updates]);
    const updatedTicket = updateRes.rows[0];

    // Join user fields
    const users = await query('SELECT * FROM users');
    const assignee = users.rows.find(u => u.id === updatedTicket.assignee_id);
    const reporter = users.rows.find(u => u.id === updatedTicket.reporter_id);
    const actorUser = users.rows.find(u => u.id === authorUserId) || { name: 'Teammate' };

    const clientTicket = {
      ...updatedTicket,
      assignee_name: assignee ? assignee.name : null,
      assignee_avatar: assignee ? assignee.avatar : null,
      assignee_title: assignee ? assignee.title : null,
      reporter_name: reporter ? reporter.name : null,
      subtasks: JSON.parse(updatedTicket.subtasks_json || '[]')
    };

    // Broadcast in real-time to all connected users
    broadcast({
      type: 'TICKET_UPDATED',
      ticket: clientTicket,
      statusChanged,
      oldStatus,
      newStatus: clientTicket.status,
      updatedBy: actorUser.name
    });

    // If status transitioned, send notification & email
    if (statusChanged && assignee && assignee.id !== authorUserId) {
      const notif = {
        id: `notif-${Date.now()}`,
        user_id: assignee.id,
        type: 'status_change',
        title: `${ticketId} Status: ${clientTicket.status.toUpperCase()}`,
        message: `${actorUser.name} moved "${clientTicket.title}" from ${oldStatus} to ${clientTicket.status}`,
        ticket_id: ticketId,
        is_read: false,
        created_at: new Date().toISOString()
      };
      await query('INSERT INTO notifications', [notif]);
      broadcast({ type: 'NOTIFICATION_CREATED', notification: notif });

      sendStatusChangeEmail({
        ticket: clientTicket,
        oldStatus,
        newStatus: clientTicket.status,
        updatedBy: actorUser,
        recipient: assignee
      }).catch(e => console.error('[Email Error]', e.message));
    }

    res.json({ success: true, ticket: clientTicket });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE ticket
router.delete('/:id', async (req, res) => {
  try {
    const ticketId = req.params.id;
    await query('DELETE FROM tickets', [ticketId]);

    broadcast({
      type: 'TICKET_DELETED',
      ticketId
    });

    res.json({ success: true, message: 'Ticket deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
