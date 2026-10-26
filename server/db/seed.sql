-- ==============================================================================
-- PROJECT MASTER // ScaleX.io - Seed Data
-- ==============================================================================

-- Roles: Dr. Alfred Latigo (Super Admin / Owner), Omkar & Sahil (Developers), QA Specialist
INSERT INTO roles (id, name, description, is_system, can_create_ticket, can_edit_ticket, can_delete_ticket, can_manage_roles, can_manage_users, can_assign_ticket, can_manage_sprints, can_send_messages, can_configure_settings)
VALUES
('role_owner', 'Super Admin / Owner', 'Complete executive oversight, role creation, and system configuration for Dr. Alfred Latigo', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE),
('role_developer', 'Developer', 'Full engineering capabilities: ticket management, estimates, sprints, and cross-timezone collaboration', TRUE, TRUE, TRUE, TRUE, FALSE, FALSE, TRUE, TRUE, TRUE, FALSE),
('role_qa', 'QA Specialist', 'Quality assurance, ticket verification, defect logging, and release sign-off', FALSE, TRUE, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE, TRUE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- Users: Dr. Alfred Latigo (CST), Omkar Tillu (IST), Sahil Kargutkar (CST)
INSERT INTO users (id, username, password, name, email, avatar, role_id, title, status, country, country_code, flag, timezone, city, work_start, work_end)
VALUES
('user_alfred', 'alfred', 'ScaleX2026!', 'Dr. Alfred Latigo', 'alfred@scalex.io', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80', 'role_owner', 'Founder & Super Admin', 'online', 'United States', 'US', '🇺🇸', 'America/Chicago', 'Chicago, IL (CST)', 9, 18),
('user_omi', 'omkar', 'ScaleX2026!', 'Omkar Tillu (Omi)', 'omi@scalex.io', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80', 'role_developer', 'Lead Developer & Core Architect', 'online', 'India', 'IN', '🇮🇳', 'Asia/Kolkata', 'Mumbai (IST)', 9, 18),
('user_me', 'sahil', 'ScaleX2026!', 'Sahil Kargutkar', 'sahil@scalex.io', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80', 'role_developer', 'Full-Stack Developer & QA Lead', 'online', 'United States', 'US', '🇺🇸', 'America/Chicago', 'Chicago, IL (CST)', 9, 18)
ON CONFLICT (id) DO NOTHING;

-- Tickets: High-impact engineering tickets across ScaleX Labs Prototypes
INSERT INTO tickets (id, title, description, status, priority, component, project_id, assignee_id, reporter_id, story_points, estimated_hours, remaining_hours, logged_hours, due_date, subtasks_json)
VALUES
('MAS-101', 'Crusher Unit Telemetry Ingestion Pipeline', 'Design high-throughput ingestion pipeline for crusher operational metrics and sensor streams with sub-5ms latency.', 'in_progress', 'critical', 'backend', 'crusher_mgmt', 'user_omi', 'user_alfred', 8, 16.0, 6.0, 10.0, '2026-10-30', '[{"id":"sub-1","title":"Benchmark sensor ingestion rate","completed":true},{"id":"sub-2","title":"Implement time-series buffer","completed":true},{"id":"sub-3","title":"Stress test connection pool saturation","completed":false}]'),

('MAS-102', 'Crusher Maintenance & Downtime Diagnostic Engine', 'Build downtime logging, maintenance schedules, and alert thresholds for industrial stone crushing machinery.', 'in_progress', 'high', 'frontend', 'crusher_mgmt', 'user_me', 'user_omi', 5, 12.0, 4.0, 8.0, '2026-10-28', '[{"id":"sub-4","title":"Design downtime incident form","completed":true},{"id":"sub-5","title":"Implement preventative maintenance calendar","completed":true},{"id":"sub-6","title":"Integrate machine status badges","completed":false}]'),

('MAS-103', 'Diesel Bulk Dispense Flow Meter Calibration API', 'Develop precision metering API and audit logging for industrial bulk diesel fueling stations to prevent shrinkage.', 'in_review', 'high', 'backend', 'diesel_fuel', 'user_omi', 'user_alfred', 5, 10.0, 2.0, 8.0, '2026-10-27', '[{"id":"sub-7","title":"Flow sensor calibration protocol","completed":true},{"id":"sub-8","title":"Tamper-detection audit logging","completed":true},{"id":"sub-9","title":"Dr. Latigo executive verification sign-off","completed":false}]'),

('MAS-104', 'Bulk Fuel Storage Tank Ultrasonic Level Telemetry', 'Real-time WebSocket monitoring of bulk diesel storage levels with automated low-fuel threshold alerts.', 'todo', 'high', 'frontend', 'diesel_fuel', 'user_me', 'user_omi', 5, 8.0, 8.0, 0.0, '2026-11-02', '[{"id":"sub-10","title":"Sensor telemetry UI gauge","completed":false},{"id":"sub-11","title":"Threshold alert trigger logic","completed":false},{"id":"sub-12","title":"Historical consumption chart","completed":false}]'),

('MAS-105', 'Property Tax Assessment & Cadastral Registry Service', 'Implement parcel evaluation algorithm and automated tax assessment schedule generator for municipal properties.', 'in_progress', 'medium', 'backend', 'property_tax', 'user_me', 'user_alfred', 8, 14.0, 5.0, 9.0, '2026-10-29', '[{"id":"sub-13","title":"Cadastral boundary schema","completed":true},{"id":"sub-14","title":"Tax multiplier calculation rule engine","completed":true},{"id":"sub-15","title":"Automated municipal tax invoice generator","completed":false}]'),

('MAS-106', 'Digital Land Parcel Ownership Ledger & Audit Trail', 'Cryptographically verified land title transfers and tamper-evident deed registration ledger.', 'todo', 'medium', 'security', 'property_tax', 'user_omi', 'user_me', 5, 10.0, 10.0, 0.0, '2026-11-04', '[{"id":"sub-16","title":"Deed transfer schema definition","completed":false},{"id":"sub-17","title":"Immutable hash verification hook","completed":false},{"id":"sub-18","title":"Deed certificate PDF renderer","completed":false}]'),

('MAS-107', 'Archmaster Blueprint Versioning & Asset Vault', 'Cloud-native CAD drawing repository with semantic diffing, layer annotations, and approval workflows.', 'backlog', 'medium', 'frontend', 'archmaster', 'user_omi', 'user_alfred', 8, 16.0, 16.0, 0.0, '2026-11-10', '[{"id":"sub-19","title":"CAD file storage and preview service","completed":false},{"id":"sub-20","title":"Multi-tenant project isolation","completed":false}]'),

('MAS-108', 'Dynamic RBAC Matrix & Executive Stakeholder Portal', 'Dynamic role governance allowing Dr. Alfred Latigo to define roles with bitmasks for investors, donors, and devs.', 'done', 'low', 'security', 'scalex_core', 'user_alfred', 'user_alfred', 3, 6.0, 0.0, 6.0, '2026-10-24', '[{"id":"sub-21","title":"Dynamic role definition schema","completed":true},{"id":"sub-22","title":"Controlled stakeholder read-only permissions","completed":true}]')
ON CONFLICT (id) DO NOTHING;

-- Seed Messages
INSERT INTO messages (id, channel, sender_id, recipient_id, ticket_id, content, created_at)
VALUES
('msg-1', 'engineering', 'user_alfred', NULL, NULL, 'Team, ScaleX Project Master is live. Real-time PostgreSQL ticket matrix, CST/IST timezone coordination, and prototype tracking are fully active.', NOW() - INTERVAL '2 hours'),
('msg-2', 'crusher-mgmt', 'user_omi', NULL, NULL, '@Alfred @Sahil I am optimizing the crusher telemetry ingestion on MAS-101. Running benchmarks against PostgreSQL partition tables.', NOW() - INTERVAL '90 minutes'),
('msg-3', 'engineering', 'user_me', NULL, NULL, '@Omi WebSocket event multiplexer is hooked into the Kanban board. Sub-millisecond state updates are propagating across Chicago and Mumbai seamlessly!', NOW() - INTERVAL '45 minutes'),
('msg-4', NULL, 'user_alfred', 'user_me', NULL, 'Sahil, make sure the daily progress feed captures all work done by you and Omi so I can review it between our weekly syncs.', NOW() - INTERVAL '30 minutes'),
('msg-5', NULL, 'user_me', 'user_alfred', NULL, 'Understood Dr. Latigo! The Daily Progress Updates & Standup Feed (LOI Section 5) is fully integrated with live filters and hour logging.', NOW() - INTERVAL '20 minutes')
ON CONFLICT (id) DO NOTHING;

-- Seed Notifications
INSERT INTO notifications (id, user_id, type, title, message, ticket_id, is_read, created_at)
VALUES
('notif-1', 'user_me', 'assignment', 'Assigned: MAS-102', 'Dr. Alfred Latigo assigned you to "Crusher Maintenance & Downtime Diagnostic Engine"', 'MAS-102', FALSE, NOW() - INTERVAL '1 hour'),
('notif-2', 'user_omi', 'mention', 'Mentioned in #crusher-mgmt', 'Dr. Alfred Latigo: "@Alfred @Sahil I am optimizing the crusher telemetry ingestion on MAS-101"', 'MAS-101', FALSE, NOW() - INTERVAL '90 minutes'),
('notif-3', 'user_alfred', 'daily_standup', 'Daily Progress: Sahil & Omi', 'Sahil and Omkar submitted their daily standup updates for Crusher & Diesel Management.', NULL, TRUE, NOW() - INTERVAL '3 hours')
ON CONFLICT (id) DO NOTHING;

-- Seed Daily Updates (LOI Section 5: Standup & Daily Progress Feed)
INSERT INTO daily_updates (id, user_id, project, completed_today, working_on_next, blockers_or_risks, hours_logged, update_date, created_at)
VALUES
('update-1', 'user_omi', 'Crusher Management System', 'Implemented partition tables for crusher sensor metrics; completed cold cache EXPLAIN ANALYZE benchmarks with sub-4ms response.', 'Connection pool stress testing with PgBouncer and high concurrency replay.', 'None. Telemetry schemas validated against real-world specs.', 8.0, CURRENT_DATE, NOW() - INTERVAL '2 hours'),
('update-2', 'user_me', 'Diesel Bulk Fuel Management', 'Completed WebSocket real-time event pipeline for ticket moves and fuel sensor updates; wired UI time tracking (+30m, +1h, +2h).', 'Integrating Ultrasonic tank level telemetry widget and automated low-fuel threshold alerts.', 'None. Cross-timezone latency between Chicago and Mumbai verified under 120ms.', 8.0, CURRENT_DATE, NOW() - INTERVAL '1 hour'),
('update-3', 'user_omi', 'Property Registration Tax System', 'Designed cadastral boundary schema and tax assessment formula multiplier.', 'Automating municipal tax invoice generation and ledger verification.', 'None.', 7.5, CURRENT_DATE - INTERVAL '1 day', NOW() - INTERVAL '25 hours'),
('update-4', 'user_me', 'ScaleX Core Platform', 'Delivered dynamic RBAC matrix for Dr. Alfred Latigo and live CST/IST Golden Overlap collaboration modal.', 'Daily progress feed integration and transactional email sandbox.', 'None.', 8.5, CURRENT_DATE - INTERVAL '1 day', NOW() - INTERVAL '24 hours')
ON CONFLICT (id) DO NOTHING;

-- Seed Email Logs (Live Email Sandbox)
INSERT INTO email_logs (id, recipient_email, recipient_name, subject, html_content, trigger_event, sent_at)
VALUES
('email-1', 'sahil@scalex.io', 'Sahil Kargutkar', '[ScaleX Project Master] You were assigned to MAS-102', '<h2>ScaleX Project Master</h2><p>Hi <b>Sahil</b>,</p><p>Dr. Alfred Latigo has assigned you to ticket <b>MAS-102: Crusher Maintenance & Downtime Diagnostic Engine</b>.</p><p><b>Project:</b> Crusher Management System<br><b>Priority:</b> HIGH<br><b>Estimated Hours:</b> 12.0h<br><b>Target Due Date:</b> 2026-10-28</p><p><a href="#ticket/MAS-102" style="background:#0284c7;color:#fff;padding:8px 16px;border-radius:6px;text-decoration:none;">View Ticket in Real-Time</a></p>', 'assignment', NOW() - INTERVAL '1 hour'),
('email-2', 'omi@scalex.io', 'Omkar Tillu (Omi)', '[ScaleX Project Master] You were assigned to MAS-101', '<h2>ScaleX Project Master</h2><p>Hi <b>Omi</b>,</p><p>Dr. Alfred Latigo has assigned you to critical ticket <b>MAS-101: Crusher Unit Telemetry Ingestion Pipeline</b>.</p><p><b>Project:</b> Crusher Management System<br><b>Priority:</b> CRITICAL<br><b>Estimated Hours:</b> 16.0h<br><b>Target Due Date:</b> 2026-10-30</p><p><a href="#ticket/MAS-101" style="background:#0284c7;color:#fff;padding:8px 16px;border-radius:6px;text-decoration:none;">View Ticket in Real-Time</a></p>', 'assignment', NOW() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;

