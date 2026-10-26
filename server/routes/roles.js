// ==============================================================================
// PROJECT MASTER // ScaleX.io - Dynamic Role & Permissions Management
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';
import { broadcast } from '../services/websocket.js';

const router = express.Router();

// GET all roles with permissions
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM roles');
    res.json({ success: true, roles: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// CREATE new custom role (Alfred / Owner only)
router.post('/', async (req, res) => {
  try {
    const {
      name,
      description,
      can_create_ticket = true,
      can_edit_ticket = true,
      can_delete_ticket = false,
      can_manage_roles = false,
      can_manage_users = false,
      can_assign_ticket = true,
      can_manage_sprints = false,
      can_send_messages = true,
      can_configure_settings = false
    } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Role name is required.' });
    }

    const roleId = `role_${Date.now()}`;
    const newRole = {
      id: roleId,
      name,
      description: description || 'Custom enterprise role',
      is_system: false,
      can_create_ticket: Boolean(can_create_ticket),
      can_edit_ticket: Boolean(can_edit_ticket),
      can_delete_ticket: Boolean(can_delete_ticket),
      can_manage_roles: Boolean(can_manage_roles),
      can_manage_users: Boolean(can_manage_users),
      can_assign_ticket: Boolean(can_assign_ticket),
      can_manage_sprints: Boolean(can_manage_sprints),
      can_send_messages: Boolean(can_send_messages),
      can_configure_settings: Boolean(can_configure_settings),
      created_at: new Date().toISOString()
    };

    await query('INSERT INTO roles', [newRole]);

    broadcast({
      type: 'ROLE_CREATED',
      role: newRole
    });

    console.log(`🛡️ [RBAC] New role created by Owner: ${name} (${roleId})`);
    res.status(201).json({ success: true, role: newRole });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE existing role permissions
router.put('/:id', async (req, res) => {
  try {
    const roleId = req.params.id;
    const updates = req.body;

    const result = await query('UPDATE roles', [roleId, updates]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Role not found.' });
    }

    const updatedRole = result.rows[0];
    broadcast({
      type: 'ROLE_UPDATED',
      role: updatedRole
    });

    res.json({ success: true, role: updatedRole });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE role (custom roles only)
router.delete('/:id', async (req, res) => {
  try {
    const roleId = req.params.id;
    if (roleId === 'role_owner' || roleId === 'role_developer') {
      return res.status(403).json({ success: false, error: 'System roles cannot be deleted.' });
    }

    await query('DELETE FROM roles', [roleId]);

    broadcast({
      type: 'ROLE_DELETED',
      roleId
    });

    res.json({ success: true, message: 'Role deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
