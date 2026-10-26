// ==============================================================================
// PROJECT MASTER // ScaleX.io - Developer Workload & Pending Items Matrix
// ==============================================================================
import express from 'express';
import { query } from '../db/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const usersRes = await query('SELECT * FROM users');
    const ticketsRes = await query('SELECT * FROM tickets');

    const users = usersRes.rows;
    const tickets = ticketsRes.rows;

    const SPRINT_CAPACITY_HOURS = 40.0;

    const workloadMatrix = users.map(user => {
      const userTickets = tickets.filter(t => t.assignee_id === user.id);

      const inProgress = userTickets.filter(t => t.status === 'in_progress');
      const pending = userTickets.filter(t => ['todo', 'in_review', 'blocked'].includes(t.status));
      const backlog = userTickets.filter(t => t.status === 'backlog');
      const done = userTickets.filter(t => t.status === 'done');
      const blocked = userTickets.filter(t => t.status === 'blocked');

      const totalEstimated = userTickets.reduce((acc, t) => acc + (Number(t.estimated_hours) || 0), 0);
      const totalRemaining = userTickets.reduce((acc, t) => acc + (Number(t.remaining_hours) || 0), 0);
      const totalLogged = userTickets.reduce((acc, t) => acc + (Number(t.logged_hours) || 0), 0);

      const capacityRatio = Math.min(100, Math.round((totalEstimated / SPRINT_CAPACITY_HOURS) * 100));

      // Bottleneck warnings
      const warnings = [];
      if (blocked.length > 0) {
        warnings.push(`${blocked.length} blocked ticket(s) needing resolution`);
      }
      if (inProgress.length > 2) {
        warnings.push(`High concurrency: ${inProgress.length} tasks in progress simultaneously`);
      }
      if (totalEstimated > SPRINT_CAPACITY_HOURS) {
        warnings.push(`Over capacity by ${(totalEstimated - SPRINT_CAPACITY_HOURS).toFixed(1)}h`);
      }

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          title: user.title,
          role_name: user.role_name
        },
        metrics: {
          totalTickets: userTickets.length,
          activeCount: inProgress.length,
          pendingCount: pending.length,
          backlogCount: backlog.length,
          doneCount: done.length,
          blockedCount: blocked.length,
          totalEstimatedHours: totalEstimated,
          totalRemainingHours: totalRemaining,
          totalLoggedHours: totalLogged,
          capacityPercentage: capacityRatio,
          sprintCapacityHours: SPRINT_CAPACITY_HOURS
        },
        warnings,
        activeTickets: inProgress,
        pendingTickets: pending,
        backlogTickets: backlog,
        completedTickets: done
      };
    });

    res.json({
      success: true,
      summary: {
        totalEngineers: users.length,
        totalActiveTasks: tickets.filter(t => t.status === 'in_progress').length,
        totalPendingTasks: tickets.filter(t => ['todo', 'in_review', 'blocked'].includes(t.status)).length,
        totalCompletedTasks: tickets.filter(t => t.status === 'done').length,
        totalSprintHoursRemaining: tickets.reduce((acc, t) => acc + (Number(t.remaining_hours) || 0), 0)
      },
      workloads: workloadMatrix
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
