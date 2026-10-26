// ==============================================================================
// PROJECT MASTER // ScaleX.io - Transactional Email Engine & Live Sandbox
// ==============================================================================
import { query } from '../db/db.js';
import { broadcast } from './websocket.js';

export async function sendTransactionalEmail({ recipientEmail, recipientName, subject, triggerEvent, htmlContent }) {
  const emailId = `email-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  const emailRecord = {
    id: emailId,
    recipient_email: recipientEmail,
    recipient_name: recipientName,
    subject: subject,
    html_content: htmlContent,
    trigger_event: triggerEvent,
    sent_at: new Date().toISOString()
  };

  // Persist into database log
  await query('INSERT INTO email_logs', [emailRecord]);

  // Real-time broadcast to all client dashboards (renders in Live Email Sandbox)
  broadcast({
    type: 'EMAIL_DISPATCHED',
    email: emailRecord
  });

  console.log(`📨 [Email Service] Dispatched [${triggerEvent}] to ${recipientEmail} ("${subject}")`);
  return emailRecord;
}

// 1. Ticket Assignment Template
export async function sendTicketAssignedEmail({ user, ticket, assignedBy }) {
  const subject = `[ScaleX Project Master] You were assigned to ${ticket.id}: ${ticket.title}`;
  const priorityColor = {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#0284c7',
    low: '#64748b'
  }[ticket.priority] || '#0284c7';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.06);">
      <div style="background: #0f172a; padding: 24px; color: #ffffff; display: flex; align-items: center; justify-content: space-between;">
        <div>
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #38bdf8; font-weight: 700;">ScaleX Project Master</span>
          <h2 style="margin: 4px 0 0; font-size: 20px; font-weight: 700; color: #ffffff;">New Ticket Assignment</h2>
        </div>
        <span style="background: ${priorityColor}; color: #ffffff; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; text-transform: uppercase;">${ticket.priority}</span>
      </div>
      <div style="padding: 24px; color: #334155; line-height: 1.6;">
        <p style="margin-top: 0; font-size: 15px;">Hello <b>${user.name}</b>,</p>
        <p><b>${assignedBy ? assignedBy.name : 'System'}</b> has assigned you to the following engineering ticket:</p>
        
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid #0284c7; padding: 16px; border-radius: 8px; margin: 20px 0;">
          <div style="font-size: 13px; font-weight: 700; color: #0284c7; margin-bottom: 4px;">${ticket.id} · ${ticket.component.toUpperCase()}</div>
          <h3 style="margin: 0 0 8px; color: #0f172a; font-size: 17px;">${ticket.title}</h3>
          <p style="margin: 0; color: #64748b; font-size: 14px;">${ticket.description || 'No description provided.'}</p>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #f1f5f9; padding: 14px 18px; border-radius: 8px; margin-bottom: 24px; font-size: 13px;">
          <div><b>Estimated Completion:</b> ${ticket.estimated_hours}h (${ticket.remaining_hours}h remaining)</div>
          <div><b>Target Deadline:</b> ${ticket.due_date || 'Flexible'}</div>
          <div><b>Story Points:</b> ${ticket.story_points} pts</div>
          <div><b>Current Status:</b> <span style="text-transform: capitalize; color: #0f172a; font-weight: 600;">${ticket.status.replace('_', ' ')}</span></div>
        </div>

        <div style="text-align: center; margin: 28px 0 10px;">
          <a href="#ticket/${ticket.id}" style="background: #0284c7; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">Open Ticket in Real-Time Workspace →</a>
        </div>
      </div>
      <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 24px; font-size: 12px; color: #94a3b8; text-align: center;">
        ScaleX.io Autonomous Engineering Operations · Automated Transactional Dispatch
      </div>
    </div>
  `;

  return sendTransactionalEmail({
    recipientEmail: user.email,
    recipientName: user.name,
    subject,
    triggerEvent: 'assignment',
    htmlContent: html
  });
}

// 2. Status Transition Email
export async function sendStatusChangeEmail({ ticket, oldStatus, newStatus, updatedBy, recipient }) {
  const subject = `[ScaleX Project Master] ${ticket.id} status changed to ${newStatus.toUpperCase()}`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0f172a; padding: 20px; color: #ffffff;">
        <span style="font-size: 11px; text-transform: uppercase; color: #38bdf8; font-weight: 700;">ScaleX Status Transition</span>
        <h3 style="margin: 4px 0 0; color: #ffffff;">Ticket ${ticket.id} Updated</h3>
      </div>
      <div style="padding: 20px; color: #334155; line-height: 1.6;">
        <p>Hi <b>${recipient.name}</b>,</p>
        <p><b>${updatedBy.name}</b> changed the status of <b>${ticket.id}</b>:</p>
        <div style="display: flex; align-items: center; gap: 12px; margin: 16px 0; font-size: 15px;">
          <span style="background: #e2e8f0; padding: 6px 12px; border-radius: 6px; text-decoration: line-through; color: #64748b;">${oldStatus.replace('_', ' ')}</span>
          <span style="color: #0284c7; font-weight: 700;">➔</span>
          <span style="background: #dbeafe; color: #1e40af; font-weight: 700; padding: 6px 12px; border-radius: 6px; text-transform: uppercase;">${newStatus.replace('_', ' ')}</span>
        </div>
        <p><b>Title:</b> ${ticket.title}</p>
        <p><a href="#ticket/${ticket.id}" style="color: #0284c7; font-weight: 600;">View in Kanban Board →</a></p>
      </div>
    </div>
  `;

  return sendTransactionalEmail({
    recipientEmail: recipient.email,
    recipientName: recipient.name,
    subject,
    triggerEvent: 'status_change',
    htmlContent: html
  });
}

// 3. Mention Notification Email
export async function sendMentionEmail({ mentionedUser, author, contextType, contextTitle, textContent }) {
  const subject = `[ScaleX Project Master] ${author.name} mentioned you in ${contextTitle}`;
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0f172a; padding: 20px; color: #ffffff;">
        <span style="font-size: 11px; text-transform: uppercase; color: #38bdf8; font-weight: 700;">ScaleX Team Messaging</span>
        <h3 style="margin: 4px 0 0; color: #ffffff;">You were mentioned by ${author.name}</h3>
      </div>
      <div style="padding: 20px; color: #334155; line-height: 1.6;">
        <p>Hi <b>${mentionedUser.name}</b>,</p>
        <p><b>${author.name}</b> mentioned you in <b>${contextTitle}</b>:</p>
        <blockquote style="margin: 16px 0; padding: 12px 16px; background: #f8fafc; border-left: 4px solid #38bdf8; color: #1e293b; font-style: italic;">
          "${textContent}"
        </blockquote>
        <p><a href="#chat" style="color: #0284c7; font-weight: 600;">Open Chat Thread →</a></p>
      </div>
    </div>
  `;

  return sendTransactionalEmail({
    recipientEmail: mentionedUser.email,
    recipientName: mentionedUser.name,
    subject,
    triggerEvent: 'mention',
    htmlContent: html
  });
}
