-- ==============================================================================
-- PROJECT MASTER // ScaleX.io - Enterprise Database Schema (PostgreSQL 16)
-- ==============================================================================

-- 1. ROLES TABLE (Dynamic RBAC)
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    description TEXT,
    is_system BOOLEAN DEFAULT FALSE,
    can_create_ticket BOOLEAN DEFAULT TRUE,
    can_edit_ticket BOOLEAN DEFAULT TRUE,
    can_delete_ticket BOOLEAN DEFAULT FALSE,
    can_manage_roles BOOLEAN DEFAULT FALSE,
    can_manage_users BOOLEAN DEFAULT FALSE,
    can_assign_ticket BOOLEAN DEFAULT TRUE,
    can_manage_sprints BOOLEAN DEFAULT FALSE,
    can_send_messages BOOLEAN DEFAULT TRUE,
    can_configure_settings BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    username VARCHAR(64) UNIQUE,
    password VARCHAR(255) DEFAULT 'ScaleX2026!',
    name VARCHAR(128) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    avatar VARCHAR(255),
    role_id VARCHAR(64) REFERENCES roles(id) ON DELETE SET NULL,
    title VARCHAR(128),
    status VARCHAR(32) DEFAULT 'online', -- online, busy, away, offline
    country VARCHAR(64) DEFAULT 'United States',
    country_code VARCHAR(8) DEFAULT 'US',
    flag VARCHAR(8) DEFAULT '🇺🇸',
    timezone VARCHAR(64) DEFAULT 'UTC',
    city VARCHAR(64) DEFAULT 'Remote',
    work_start INTEGER DEFAULT 9,
    work_end INTEGER DEFAULT 18,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. TICKETS TABLE (Real-Time Agile & Estimation Matrix)
CREATE TABLE IF NOT EXISTS tickets (
    id VARCHAR(32) PRIMARY KEY, -- e.g. MAS-101
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'backlog', -- backlog, todo, in_progress, in_review, blocked, done
    priority VARCHAR(32) NOT NULL DEFAULT 'medium', -- critical, high, medium, low
    component VARCHAR(64) DEFAULT 'backend', -- backend, frontend, postgresql, devops, ui_ux, security
    project_id VARCHAR(64) DEFAULT 'scalex_core', -- scalex_core, crusher_mgmt, diesel_fuel, property_tax, archmaster
    assignee_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    reporter_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    story_points INTEGER DEFAULT 3,
    estimated_hours NUMERIC(6,2) DEFAULT 8.0,
    remaining_hours NUMERIC(6,2) DEFAULT 8.0,
    logged_hours NUMERIC(6,2) DEFAULT 0.0,
    due_date DATE,
    subtasks_json TEXT DEFAULT '[]', -- JSON string of subtask checklists
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. MESSAGES TABLE (Real-Time IM & Ticket Threads)
CREATE TABLE IF NOT EXISTS messages (
    id VARCHAR(64) PRIMARY KEY,
    channel VARCHAR(64), -- 'general', 'engineering', 'crusher-mgmt', 'diesel-fuel', 'property-tax'
    sender_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE, -- NULL if channel broadcast
    ticket_id VARCHAR(32) REFERENCES tickets(id) ON DELETE CASCADE, -- Set if contextual to ticket
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. NOTIFICATIONS TABLE (In-App Alert Center)
CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(64) NOT NULL, -- 'assignment', 'status_change', 'mention', 'estimate_overdue', 'daily_standup'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    ticket_id VARCHAR(32) REFERENCES tickets(id) ON DELETE CASCADE,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. EMAIL LOGS TABLE (Transactional Outbox & Live Sandbox)
CREATE TABLE IF NOT EXISTS email_logs (
    id VARCHAR(64) PRIMARY KEY,
    recipient_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(128) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    html_content TEXT NOT NULL,
    trigger_event VARCHAR(64) NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. DAILY UPDATES TABLE (LOI Section 5: Standup & Daily Progress Feed)
CREATE TABLE IF NOT EXISTS daily_updates (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project VARCHAR(64) NOT NULL DEFAULT 'ScaleX Core Platform',
    completed_today TEXT NOT NULL,
    working_on_next TEXT NOT NULL,
    blockers_or_risks TEXT DEFAULT 'None',
    hours_logged NUMERIC(4,2) DEFAULT 8.0,
    update_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_assignee ON tickets(assignee_id);
CREATE INDEX IF NOT EXISTS idx_tickets_project ON tickets(project_id);
CREATE INDEX IF NOT EXISTS idx_messages_channel ON messages(channel);
CREATE INDEX IF NOT EXISTS idx_messages_direct ON messages(sender_id, recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_daily_updates_user ON daily_updates(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_updates_date ON daily_updates(update_date);
