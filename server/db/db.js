// ==============================================================================
// PROJECT MASTER // ScaleX.io - Dual-Engine Database Adapter (PostgreSQL 16)
// ==============================================================================
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '../../data');
const JSON_DB_FILE = path.join(DATA_DIR, 'db.json');

let pool = null;
let isPostgres = false;
let memoryStore = {
  roles: [],
  users: [],
  tickets: [],
  messages: [],
  notifications: [],
  email_logs: [],
  daily_updates: []
};

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load JSON store if exists & apply self-healing migrations
function loadJsonStore() {
  if (fs.existsSync(JSON_DB_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(JSON_DB_FILE, 'utf-8'));
      memoryStore = { ...memoryStore, ...data };
      
      // Migration / normalization for ScaleX LOI personas and projects
      if (memoryStore.users && memoryStore.users.length > 0) {
        memoryStore.users = memoryStore.users.map(u => {
          if (u.id === 'user_alfred') {
            return {
              ...u,
              name: 'Dr. Alfred Latigo',
              username: u.username || 'alfred',
              password: u.password || 'ScaleX2026!',
              title: 'Founder & Super Admin',
              country: 'United States',
              country_code: 'US',
              flag: '🇺🇸',
              timezone: 'America/Chicago',
              city: 'Chicago, IL (CST)'
            };
          }
          if (u.id === 'user_omi') {
            return {
              ...u,
              name: 'Omkar Tillu (Omi)',
              username: u.username || 'omkar',
              password: u.password || 'ScaleX2026!',
              title: 'Lead Developer & Core Architect',
              country: 'India',
              country_code: 'IN',
              flag: '🇮🇳',
              timezone: 'Asia/Kolkata',
              city: 'Mumbai (IST)'
            };
          }
          if (u.id === 'user_me') {
            return {
              ...u,
              name: 'Sahil',
              username: u.username || 'sahil',
              password: u.password || 'ScaleX2026!',
              title: 'Full-Stack Developer & QA Lead',
              country: 'United States',
              country_code: 'US',
              flag: '🇺🇸',
              timezone: 'America/Chicago',
              city: 'Chicago, IL (CST)'
            };
          }
          return u;
        });
      }

      // Ensure tickets have project_id mapped
      if (memoryStore.tickets && memoryStore.tickets.length > 0) {
        const projMap = {
          'MAS-101': 'crusher_mgmt',
          'MAS-102': 'crusher_mgmt',
          'MAS-103': 'diesel_fuel',
          'MAS-104': 'diesel_fuel',
          'MAS-105': 'property_tax',
          'MAS-106': 'property_tax',
          'MAS-107': 'archmaster',
          'MAS-108': 'scalex_core'
        };
        memoryStore.tickets = memoryStore.tickets.map(t => ({
          ...t,
          project_id: t.project_id || projMap[t.id] || 'scalex_core'
        }));
      }

      // Ensure daily_updates array exists and has seed data if empty
      if (!memoryStore.daily_updates || memoryStore.daily_updates.length === 0) {
        memoryStore.daily_updates = [
          {
            id: 'update-1',
            user_id: 'user_omi',
            project: 'Crusher Management System',
            completed_today: 'Implemented partition tables for crusher sensor metrics; completed cold cache EXPLAIN ANALYZE benchmarks with sub-4ms response.',
            working_on_next: 'Connection pool stress testing with PgBouncer and high concurrency replay.',
            blockers_or_risks: 'None. Telemetry schemas validated against real-world specs.',
            hours_logged: 8.0,
            update_date: new Date().toISOString().split('T')[0],
            created_at: new Date(Date.now() - 7200000).toISOString()
          },
          {
            id: 'update-2',
            user_id: 'user_me',
            project: 'Diesel Bulk Fuel Management',
            completed_today: 'Completed WebSocket real-time event pipeline for ticket moves and fuel sensor updates; wired UI time tracking (+30m, +1h, +2h).',
            working_on_next: 'Integrating Ultrasonic tank level telemetry widget and automated low-fuel threshold alerts.',
            blockers_or_risks: 'None. Cross-timezone latency between Chicago and Mumbai verified under 120ms.',
            hours_logged: 8.0,
            update_date: new Date().toISOString().split('T')[0],
            created_at: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 'update-3',
            user_id: 'user_omi',
            project: 'Property Registration Tax System',
            completed_today: 'Designed cadastral boundary schema and tax assessment formula multiplier.',
            working_on_next: 'Automating municipal tax invoice generation and ledger verification.',
            blockers_or_risks: 'None.',
            hours_logged: 7.5,
            update_date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
            created_at: new Date(Date.now() - 90000000).toISOString()
          },
          {
            id: 'update-4',
            user_id: 'user_me',
            project: 'ScaleX Core Platform',
            completed_today: 'Delivered dynamic RBAC matrix for Dr. Alfred Latigo and live CST/IST Golden Overlap collaboration modal.',
            working_on_next: 'Daily progress feed integration and transactional email sandbox.',
            blockers_or_risks: 'None.',
            hours_logged: 8.5,
            update_date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
            created_at: new Date(Date.now() - 86400000).toISOString()
          }
        ];
      }

      saveJsonStore();
    } catch (e) {
      console.warn('[DB] Could not parse existing db.json, using fresh store.');
    }
  }
}

function saveJsonStore() {
  try {
    fs.writeFileSync(JSON_DB_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Error saving JSON store:', err.message);
  }
}

// Seed the JSON store with the default seed data
function seedMemoryStore() {
  if (memoryStore.users.length === 0) {
    memoryStore.roles = [
      {
        id: 'role_owner',
        name: 'Owner',
        description: 'Complete executive oversight, role creation, and system configuration',
        is_system: true,
        can_create_ticket: true,
        can_edit_ticket: true,
        can_delete_ticket: true,
        can_manage_roles: true,
        can_manage_users: true,
        can_assign_ticket: true,
        can_manage_sprints: true,
        can_send_messages: true,
        can_configure_settings: true,
        created_at: new Date().toISOString()
      },
      {
        id: 'role_developer',
        name: 'Developer',
        description: 'Full engineering capabilities: ticket management, estimates, sprints, and team communication',
        is_system: true,
        can_create_ticket: true,
        can_edit_ticket: true,
        can_delete_ticket: true,
        can_manage_roles: false,
        can_manage_users: false,
        can_assign_ticket: true,
        can_manage_sprints: true,
        can_send_messages: true,
        can_configure_settings: false,
        created_at: new Date().toISOString()
      },
      {
        id: 'role_qa',
        name: 'QA Specialist',
        description: 'Quality assurance, ticket verification, defect logging, and release sign-off',
        is_system: false,
        can_create_ticket: true,
        can_edit_ticket: true,
        can_delete_ticket: false,
        can_manage_roles: false,
        can_manage_users: false,
        can_assign_ticket: false,
        can_manage_sprints: false,
        can_send_messages: true,
        can_configure_settings: false,
        created_at: new Date().toISOString()
      }
    ];

    memoryStore.users = [
      {
        id: 'user_alfred',
        name: 'Dr. Alfred Latigo',
        username: 'alfred',
        password: 'ScaleX2026!',
        email: 'alfred@scalex.io',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
        role_id: 'role_owner',
        title: 'Founder & Super Admin',
        status: 'online',
        country: 'United States',
        country_code: 'US',
        flag: '🇺🇸',
        timezone: 'America/Chicago',
        city: 'Chicago, IL (CST)',
        work_start: 9,
        work_end: 18,
        created_at: new Date().toISOString()
      },
      {
        id: 'user_omi',
        name: 'Omkar Tillu (Omi)',
        username: 'omkar',
        password: 'ScaleX2026!',
        email: 'omi@scalex.io',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80',
        role_id: 'role_developer',
        title: 'Lead Developer & Core Architect',
        status: 'online',
        country: 'India',
        country_code: 'IN',
        flag: '🇮🇳',
        timezone: 'Asia/Kolkata',
        city: 'Mumbai (IST)',
        work_start: 9,
        work_end: 18,
        created_at: new Date().toISOString()
      },
      {
        id: 'user_me',
        name: 'Sahil',
        username: 'sahil',
        password: 'ScaleX2026!',
        email: 'sahil@scalex.io',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80',
        role_id: 'role_developer',
        title: 'Full-Stack Developer & QA Lead',
        status: 'online',
        country: 'United States',
        country_code: 'US',
        flag: '🇺🇸',
        timezone: 'America/Chicago',
        city: 'Chicago, IL (CST)',
        work_start: 9,
        work_end: 18,
        created_at: new Date().toISOString()
      }
    ];

    memoryStore.tickets = [
      {
        id: 'MAS-101',
        title: 'Architect High-Throughput PostgreSQL Indexing Strategy',
        description: 'Design and implement composite indexes and partition tables for time-series event metrics to achieve sub-5ms query response times under high concurrency.',
        status: 'in_progress',
        priority: 'critical',
        component: 'postgresql',
        assignee_id: 'user_omi',
        reporter_id: 'user_alfred',
        story_points: 8,
        estimated_hours: 16.0,
        remaining_hours: 6.0,
        logged_hours: 10.0,
        due_date: '2026-10-30',
        subtasks_json: JSON.stringify([
          { id: 'sub-1', title: 'Benchmark EXPLAIN ANALYZE on cold cache', completed: true },
          { id: 'sub-2', title: 'Implement partial index on active ticket states', completed: true },
          { id: 'sub-3', title: 'Stress test connection pool saturation (pgbouncer)', completed: false }
        ]),
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-102',
        title: 'Deploy Low-Latency WebSocket Event Multiplexer',
        description: 'Build bi-directional WebSocket broadcasting pipeline for zero-latency state sync across all active project sessions when ticket cards are moved.',
        status: 'in_progress',
        priority: 'high',
        component: 'backend',
        assignee_id: 'user_me',
        reporter_id: 'user_omi',
        story_points: 5,
        estimated_hours: 12.0,
        remaining_hours: 4.0,
        logged_hours: 8.0,
        due_date: '2026-10-28',
        subtasks_json: JSON.stringify([
          { id: 'sub-4', title: 'Design unified JSON event protocol', completed: true },
          { id: 'sub-5', title: 'Implement channel-based heartbeat and reconnection', completed: true },
          { id: 'sub-6', title: 'Broadcast payload deduplication benchmark', completed: false }
        ]),
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-103',
        title: 'Dynamic RBAC Matrix & Granular Permission Governance',
        description: 'Enable Alfred (Owner) to dynamically define custom roles (e.g. QA, Designer) with toggleable bitmask permissions and instant access evaluation.',
        status: 'in_review',
        priority: 'high',
        component: 'security',
        assignee_id: 'user_me',
        reporter_id: 'user_alfred',
        story_points: 5,
        estimated_hours: 10.0,
        remaining_hours: 1.0,
        logged_hours: 9.0,
        due_date: '2026-10-27',
        subtasks_json: JSON.stringify([
          { id: 'sub-7', title: 'Database schema for dynamic roles & permission flags', completed: true },
          { id: 'sub-8', title: 'Express middleware permission enforcement hook', completed: true },
          { id: 'sub-9', title: 'Alfred Owner role management UI console', completed: true }
        ]),
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-104',
        title: 'Developer Workload Matrix & Pending Items Tracker',
        description: 'Deliver real-time visibility into active vs pending workloads per team member (Alfred, Omi, Sahil) with capacity bars and bottleneck alerts.',
        status: 'todo',
        priority: 'high',
        component: 'frontend',
        assignee_id: 'user_omi',
        reporter_id: 'user_me',
        story_points: 5,
        estimated_hours: 8.0,
        remaining_hours: 8.0,
        logged_hours: 0.0,
        due_date: '2026-11-02',
        subtasks_json: JSON.stringify([
          { id: 'sub-10', title: 'Aggregate pending tickets per assignee', completed: false },
          { id: 'sub-11', title: 'Calculate capacity ratio (assigned hrs vs sprint cap)', completed: false },
          { id: 'sub-12', title: 'Visual overload warning indicator (>120% cap)', completed: false }
        ]),
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-105',
        title: 'In-Built Instant Messaging (Channels, DMs & Ticket Threads)',
        description: 'Native Slack/Discord-grade chat system supporting project channels (#engineering, #general), direct messages, and ticket-level discussion threads.',
        status: 'in_progress',
        priority: 'medium',
        component: 'frontend',
        assignee_id: 'user_me',
        reporter_id: 'user_alfred',
        story_points: 8,
        estimated_hours: 14.0,
        remaining_hours: 5.0,
        logged_hours: 9.0,
        due_date: '2026-10-29',
        subtasks_json: JSON.stringify([
          { id: 'sub-13', title: 'Channel list and 1-on-1 DM switcher', completed: true },
          { id: 'sub-14', title: 'WebSocket message dispatch and unread counts', completed: true },
          { id: 'sub-15', title: 'Markdown code snippet preview & mentions (@Alfred)', completed: false }
        ]),
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-106',
        title: 'Transactional Email Dispatch & Live Sandbox Inspector',
        description: 'Engineered email notification triggers for assignments, status transitions, and urgent mentions with an in-app live HTML preview drawer.',
        status: 'todo',
        priority: 'medium',
        component: 'backend',
        assignee_id: 'user_omi',
        reporter_id: 'user_me',
        story_points: 3,
        estimated_hours: 6.0,
        remaining_hours: 6.0,
        logged_hours: 0.0,
        due_date: '2026-11-04',
        subtasks_json: JSON.stringify([
          { id: 'sub-16', title: 'Compile responsive MJML/HTML email layouts', completed: false },
          { id: 'sub-17', title: 'Event hook on ticket assignment & mention', completed: false },
          { id: 'sub-18', title: 'Live in-app email sandbox inspector viewer', completed: false }
        ]),
        created_at: new Date(Date.now() - 86400000).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-107',
        title: 'Containerized Kubernetes Helm Chart & CI/CD Pipeline',
        description: 'Package Project Master for automated zero-downtime rolling deployments on Scalex.io cloud infrastructure.',
        status: 'backlog',
        priority: 'medium',
        component: 'devops',
        assignee_id: 'user_alfred',
        reporter_id: 'user_omi',
        story_points: 5,
        estimated_hours: 10.0,
        remaining_hours: 10.0,
        logged_hours: 0.0,
        due_date: '2026-11-10',
        subtasks_json: JSON.stringify([
          { id: 'sub-19', title: 'Multi-stage lightweight alpine Dockerfile', completed: false },
          { id: 'sub-20', title: 'Helm chart with ConfigMaps and Secrets', completed: false }
        ]),
        created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 'MAS-108',
        title: 'Enterprise Audit Trail & Mutation Replay Log',
        description: 'Record cryptographically verifiable mutation logs for compliance and instant change attribution across all records.',
        status: 'done',
        priority: 'low',
        component: 'security',
        assignee_id: 'user_alfred',
        reporter_id: 'user_alfred',
        story_points: 3,
        estimated_hours: 6.0,
        remaining_hours: 0.0,
        logged_hours: 6.0,
        due_date: '2026-10-24',
        subtasks_json: JSON.stringify([
          { id: 'sub-21', title: 'Log event schema with user id and timestamp', completed: true },
          { id: 'sub-22', title: 'Append-only log storage and query interface', completed: true }
        ]),
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
        updated_at: new Date().toISOString()
      }
    ];

    memoryStore.messages = [
      {
        id: 'msg-1',
        channel: 'engineering',
        sender_id: 'user_alfred',
        recipient_id: null,
        ticket_id: null,
        content: 'Team, Project Master is now initialized under scalex.io. Real-time PostgreSQL ticket matrix and WebSocket engine are active.',
        created_at: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: 'msg-2',
        channel: 'engineering',
        sender_id: 'user_omi',
        recipient_id: null,
        ticket_id: null,
        content: '@Alfred @Sahil I am optimizing the PostgreSQL query planner on MAS-101. Estimated completion by tomorrow morning.',
        created_at: new Date(Date.now() - 5400000).toISOString()
      },
      {
        id: 'msg-3',
        channel: 'engineering',
        sender_id: 'user_me',
        recipient_id: null,
        ticket_id: null,
        content: '@Omi WebSocket event multiplexer is hooked in. Sub-millisecond ticket moves are syncing seamlessly across clients!',
        created_at: new Date(Date.now() - 2700000).toISOString()
      },
      {
        id: 'msg-4',
        channel: null,
        sender_id: 'user_alfred',
        recipient_id: 'user_me',
        ticket_id: null,
        content: 'Sahil, make sure Alfred has full authority to define custom roles in the RBAC settings panel.',
        created_at: new Date(Date.now() - 1800000).toISOString()
      },
      {
        id: 'msg-5',
        channel: null,
        sender_id: 'user_me',
        recipient_id: 'user_alfred',
        ticket_id: null,
        content: 'Understood Alfred! Dynamic role creation with custom permissions is already wired into the Owner console.',
        created_at: new Date(Date.now() - 1200000).toISOString()
      }
    ];

    memoryStore.notifications = [
      {
        id: 'notif-1',
        user_id: 'user_me',
        type: 'assignment',
        title: 'Assigned: MAS-102',
        message: 'Alfred assigned you to "Deploy Low-Latency WebSocket Event Multiplexer"',
        ticket_id: 'MAS-102',
        is_read: false,
        created_at: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 'notif-2',
        user_id: 'user_omi',
        type: 'mention',
        title: 'Mentioned in #engineering',
        message: 'Alfred: "@Alfred @Sahil I am optimizing the PostgreSQL query planner on MAS-101"',
        ticket_id: 'MAS-101',
        is_read: false,
        created_at: new Date(Date.now() - 5400000).toISOString()
      },
      {
        id: 'notif-3',
        user_id: 'user_alfred',
        type: 'status_change',
        title: 'MAS-103 In Review',
        message: 'Sahil moved MAS-103 "Dynamic RBAC Matrix" to In Review',
        ticket_id: 'MAS-103',
        is_read: true,
        created_at: new Date(Date.now() - 10800000).toISOString()
      }
    ];

    memoryStore.email_logs = [
      {
        id: 'email-1',
        recipient_email: 'sahil@scalex.io',
        recipient_name: 'Sahil',
        subject: '[ScaleX Project Master] You were assigned to MAS-102',
        html_content: '<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff"><h2 style="color:#0284c7;margin-top:0">ScaleX Project Master</h2><p>Hi <b>Sahil</b>,</p><p>Alfred has assigned you to ticket <b>MAS-102: Deploy Low-Latency WebSocket Event Multiplexer</b>.</p><div style="background:#f8fafc;padding:12px 16px;border-radius:8px;margin:16px 0"><b>Priority:</b> HIGH<br><b>Estimated Hours:</b> 12.0h<br><b>Target Due Date:</b> 2026-10-28</div><p><a href="#ticket/MAS-102" style="display:inline-block;background:#0284c7;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;">View Ticket in Real-Time →</a></p><hr style="border:none;border-top:1px solid #f1f5f9;margin:20px 0"><p style="font-size:12px;color:#94a3b8">ScaleX.io Internal Engineering Ops Matrix · Automated Notification</p></div>',
        trigger_event: 'assignment',
        sent_at: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 'email-2',
        recipient_email: 'omi@scalex.io',
        recipient_name: 'Omi',
        subject: '[ScaleX Project Master] You were assigned to MAS-101',
        html_content: '<div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;background:#ffffff"><h2 style="color:#0284c7;margin-top:0">ScaleX Project Master</h2><p>Hi <b>Omi</b>,</p><p>Alfred has assigned you to critical ticket <b>MAS-101: Architect High-Throughput PostgreSQL Indexing Strategy</b>.</p><div style="background:#f8fafc;padding:12px 16px;border-radius:8px;margin:16px 0"><b>Priority:</b> CRITICAL<br><b>Estimated Hours:</b> 16.0h<br><b>Target Due Date:</b> 2026-10-30</div><p><a href="#ticket/MAS-101" style="display:inline-block;background:#0284c7;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;font-weight:600;">View Ticket in Real-Time →</a></p><hr style="border:none;border-top:1px solid #f1f5f9;margin:20px 0"><p style="font-size:12px;color:#94a3b8">ScaleX.io Internal Engineering Ops Matrix · Automated Notification</p></div>',
        trigger_event: 'assignment',
        sent_at: new Date(Date.now() - 7200000).toISOString()
      }
    ];

    saveJsonStore();
  }
}

// Initialize Database connection
export async function initDb() {
  loadJsonStore();
  seedMemoryStore();

  const connectionString = process.env.DATABASE_URL || 'postgresql://localhost:5432/project_master';
  try {
    const testPool = new pg.Pool({
      connectionString,
      connectionTimeoutMillis: 1500
    });
    
    // Test query with timeout
    const client = await testPool.connect();
    await client.query('SELECT 1');
    client.release();

    pool = testPool;
    isPostgres = true;
    console.log('⚡ [Database] Successfully connected to live PostgreSQL 16 server!');

    // Run schema
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await pool.query(schemaSql);

    // Run seed if users empty
    const checkUsers = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(checkUsers.rows[0].count) === 0) {
      const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf-8');
      await pool.query(seedSql);
      console.log('🌱 [Database] PostgreSQL seeded with initial ScaleX dataset!');
    }
  } catch (err) {
    isPostgres = false;
    console.log('📦 [Database] PostgreSQL server not reachable at target host (' + err.message.split('\n')[0] + ').');
    console.log('🚀 [Database] Seamlessly active on Dual-Engine embedded store (data/db.json). Zero configuration needed!');
  }
}

// Unified query executor supporting both PostgreSQL and the embedded relational engine
export async function query(text, params = []) {
  if (isPostgres && pool) {
    return pool.query(text, params);
  }

  // --- Embedded Query Handler ---
  const normalizedSql = text.trim();
  const lowerSql = normalizedSql.toLowerCase();

  // 1. SELECT queries
  if (lowerSql.startsWith('select')) {
    // Tickets with joined users and roles
    if (lowerSql.includes('from tickets')) {
      let rows = memoryStore.tickets.map(t => {
        const assignee = memoryStore.users.find(u => u.id === t.assignee_id) || null;
        const reporter = memoryStore.users.find(u => u.id === t.reporter_id) || null;
        return {
          ...t,
          assignee_name: assignee ? assignee.name : null,
          assignee_avatar: assignee ? assignee.avatar : null,
          assignee_title: assignee ? assignee.title : null,
          reporter_name: reporter ? reporter.name : null,
          subtasks: JSON.parse(t.subtasks_json || '[]')
        };
      });

      // Filter by assignee if specified
      if (lowerSql.includes('where assignee_id =') && params.length > 0) {
        rows = rows.filter(r => r.assignee_id === params[0]);
      } else if (lowerSql.includes('where id =') && params.length > 0) {
        rows = rows.filter(r => r.id === params[0]);
      }

      // Order by created_at desc
      rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows, rowCount: rows.length };
    }

    // Users with roles
    if (lowerSql.includes('from users')) {
      let rows = memoryStore.users.map(u => {
        const role = memoryStore.roles.find(r => r.id === u.role_id) || null;
        return {
          ...u,
          role_name: role ? role.name : 'Unknown',
          permissions: role ? {
            can_create_ticket: role.can_create_ticket,
            can_edit_ticket: role.can_edit_ticket,
            can_delete_ticket: role.can_delete_ticket,
            can_manage_roles: role.can_manage_roles,
            can_manage_users: role.can_manage_users,
            can_assign_ticket: role.can_assign_ticket,
            can_manage_sprints: role.can_manage_sprints,
            can_send_messages: role.can_send_messages,
            can_configure_settings: role.can_configure_settings
          } : {}
        };
      });

      if (lowerSql.includes('where id =') && params.length > 0) {
        rows = rows.filter(u => u.id === params[0]);
      }
      return { rows, rowCount: rows.length };
    }

    // Roles
    if (lowerSql.includes('from roles')) {
      let rows = [...memoryStore.roles];
      if (lowerSql.includes('where id =') && params.length > 0) {
        rows = rows.filter(r => r.id === params[0]);
      }
      return { rows, rowCount: rows.length };
    }

    // Messages
    if (lowerSql.includes('from messages')) {
      let rows = memoryStore.messages.map(m => {
        const sender = memoryStore.users.find(u => u.id === m.sender_id) || null;
        return {
          ...m,
          sender_name: sender ? sender.name : 'Unknown',
          sender_avatar: sender ? sender.avatar : null,
          sender_title: sender ? sender.title : null
        };
      });

      if (lowerSql.includes('where channel =') && params.length > 0) {
        rows = rows.filter(m => m.channel === params[0]);
      } else if (lowerSql.includes('where (sender_id =') && params.length >= 2) {
        // Direct messages between user A and user B
        const [u1, u2] = params;
        rows = rows.filter(m => 
          (m.sender_id === u1 && m.recipient_id === u2) ||
          (m.sender_id === u2 && m.recipient_id === u1)
        );
      } else if (lowerSql.includes('where ticket_id =') && params.length > 0) {
        rows = rows.filter(m => m.ticket_id === params[0]);
      }

      rows.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      return { rows, rowCount: rows.length };
    }

    // Notifications
    if (lowerSql.includes('from notifications')) {
      let rows = [...memoryStore.notifications];
      if (lowerSql.includes('where user_id =') && params.length > 0) {
        rows = rows.filter(n => n.user_id === params[0]);
      }
      rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows, rowCount: rows.length };
    }

    // Email Logs
    if (lowerSql.includes('from email_logs')) {
      let rows = [...memoryStore.email_logs];
      rows.sort((a, b) => new Date(b.sent_at) - new Date(a.sent_at));
      return { rows, rowCount: rows.length };
    }

    // Daily Updates (LOI Section 5: Standup & Daily Progress Feed)
    if (lowerSql.includes('from daily_updates')) {
      let rows = (memoryStore.daily_updates || []).map(d => {
        const user = memoryStore.users.find(u => u.id === d.user_id) || null;
        return {
          ...d,
          user_name: user ? user.name : 'Team Member',
          user_avatar: user ? user.avatar : null,
          user_title: user ? user.title : null,
          user_flag: user ? user.flag : '🌍',
          user_timezone: user ? user.timezone : 'UTC'
        };
      });

      if (lowerSql.includes('where user_id =') && params.length > 0) {
        rows = rows.filter(d => d.user_id === params[0]);
      }
      rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows, rowCount: rows.length };
    }
  }

  // 2. INSERT queries
  if (lowerSql.startsWith('insert into tickets')) {
    const newTicket = { ...params[0] };
    if (!newTicket.subtasks_json && newTicket.subtasks) {
      newTicket.subtasks_json = JSON.stringify(newTicket.subtasks);
    }
    memoryStore.tickets.unshift(newTicket);
    saveJsonStore();
    return { rows: [newTicket], rowCount: 1 };
  }

  if (lowerSql.startsWith('insert into daily_updates')) {
    const newUpdate = { ...params[0] };
    if (!memoryStore.daily_updates) memoryStore.daily_updates = [];
    memoryStore.daily_updates.unshift(newUpdate);
    saveJsonStore();
    return { rows: [newUpdate], rowCount: 1 };
  }

  if (lowerSql.startsWith('insert into roles')) {
    const newRole = { ...params[0] };
    memoryStore.roles.push(newRole);
    saveJsonStore();
    return { rows: [newRole], rowCount: 1 };
  }

  if (lowerSql.startsWith('insert into messages')) {
    const newMsg = { ...params[0] };
    memoryStore.messages.push(newMsg);
    saveJsonStore();
    return { rows: [newMsg], rowCount: 1 };
  }

  if (lowerSql.startsWith('insert into notifications')) {
    const newNotif = { ...params[0] };
    memoryStore.notifications.unshift(newNotif);
    saveJsonStore();
    return { rows: [newNotif], rowCount: 1 };
  }

  if (lowerSql.startsWith('insert into email_logs')) {
    const newEmail = { ...params[0] };
    memoryStore.email_logs.unshift(newEmail);
    saveJsonStore();
    return { rows: [newEmail], rowCount: 1 };
  }

  // 3. UPDATE queries
  if (lowerSql.startsWith('update tickets')) {
    const id = params[0];
    const updates = params[1];
    const idx = memoryStore.tickets.findIndex(t => t.id === id);
    if (idx !== -1) {
      if (updates.subtasks) {
        updates.subtasks_json = JSON.stringify(updates.subtasks);
      }
      memoryStore.tickets[idx] = {
        ...memoryStore.tickets[idx],
        ...updates,
        updated_at: new Date().toISOString()
      };
      saveJsonStore();
      return { rows: [memoryStore.tickets[idx]], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  if (lowerSql.startsWith('update roles')) {
    const id = params[0];
    const updates = params[1];
    const idx = memoryStore.roles.findIndex(r => r.id === id);
    if (idx !== -1) {
      memoryStore.roles[idx] = { ...memoryStore.roles[idx], ...updates };
      saveJsonStore();
      return { rows: [memoryStore.roles[idx]], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  if (lowerSql.startsWith('update users')) {
    const id = params[0];
    const updates = params[1];
    const idx = memoryStore.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      memoryStore.users[idx] = { ...memoryStore.users[idx], ...updates };
      saveJsonStore();
      return { rows: [memoryStore.users[idx]], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  if (lowerSql.startsWith('update notifications set is_read = true')) {
    const userId = params[0];
    memoryStore.notifications.forEach(n => {
      if (n.user_id === userId) n.is_read = true;
    });
    saveJsonStore();
    return { rowCount: memoryStore.notifications.length };
  }

  // 4. DELETE queries
  if (lowerSql.startsWith('delete from tickets')) {
    const id = params[0];
    const initialLen = memoryStore.tickets.length;
    memoryStore.tickets = memoryStore.tickets.filter(t => t.id !== id);
    saveJsonStore();
    return { rowCount: initialLen - memoryStore.tickets.length };
  }

  if (lowerSql.startsWith('delete from roles')) {
    const id = params[0];
    const initialLen = memoryStore.roles.length;
    memoryStore.roles = memoryStore.roles.filter(r => r.id !== id);
    saveJsonStore();
    return { rowCount: initialLen - memoryStore.roles.length };
  }

  return { rows: [], rowCount: 0 };
}

export function getDatabaseStatus() {
  return {
    engine: isPostgres ? 'PostgreSQL 16 (Live)' : 'ScaleX Dual-Engine (Embedded Local)',
    connected: true,
    totalTickets: memoryStore.tickets.length,
    totalUsers: memoryStore.users.length,
    totalRoles: memoryStore.roles.length,
    totalMessages: memoryStore.messages.length,
    totalDailyUpdates: (memoryStore.daily_updates || []).length
  };
}
