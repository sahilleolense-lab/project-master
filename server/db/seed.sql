-- ==============================================================================
-- PROJECT MASTER // ScaleX.io - Seed Data
-- ==============================================================================

-- Roles: Alfred (Owner), Omi & Me (Developers), plus QA Specialist
INSERT INTO roles (id, name, description, is_system, can_create_ticket, can_edit_ticket, can_delete_ticket, can_manage_roles, can_manage_users, can_assign_ticket, can_manage_sprints, can_send_messages, can_configure_settings)
VALUES
('role_owner', 'Owner', 'Complete executive oversight, role creation, and system configuration', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, TRUE),
('role_developer', 'Developer', 'Full engineering capabilities: ticket management, estimates, sprints, and team communication', TRUE, TRUE, TRUE, TRUE, FALSE, FALSE, TRUE, TRUE, TRUE, FALSE),
('role_qa', 'QA Specialist', 'Quality assurance, ticket verification, defect logging, and release sign-off', FALSE, TRUE, TRUE, FALSE, FALSE, FALSE, FALSE, FALSE, TRUE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- Users: Alfred (Owner), Omi (Developer), Me (Developer / Sahil)
INSERT INTO users (id, name, email, avatar, role_id, title, status, country, country_code, flag, timezone, city, work_start, work_end)
VALUES
('user_alfred', 'Alfred', 'alfred@scalex.io', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80', 'role_owner', 'System Owner & Head of Architecture', 'online', 'United Kingdom', 'GB', '🇬🇧', 'Europe/London', 'London', 9, 18),
('user_omi', 'Omi', 'omi@scalex.io', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80', 'role_developer', 'Senior Core Systems Engineer', 'online', 'Japan', 'JP', '🇯🇵', 'Asia/Tokyo', 'Tokyo', 9, 18),
('user_me', 'Me (Sahil)', 'sahil@scalex.io', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80', 'role_developer', 'Full-Stack Lead Developer', 'online', 'India', 'IN', '🇮🇳', 'Asia/Kolkata', 'Mumbai / Bangalore', 9, 18)
ON CONFLICT (id) DO NOTHING;

-- Tickets: High-impact engineering tickets showcasing full Kanban lifecycle
INSERT INTO tickets (id, title, description, status, priority, component, assignee_id, reporter_id, story_points, estimated_hours, remaining_hours, logged_hours, due_date, subtasks_json)
VALUES
('MAS-101', 'Architect High-Throughput PostgreSQL Indexing Strategy', 'Design and implement composite indexes and partition tables for time-series event metrics to achieve sub-5ms query response times under high concurrency.', 'in_progress', 'critical', 'postgresql', 'user_omi', 'user_alfred', 8, 16.0, 6.0, 10.0, '2026-10-30', '[{"id":"sub-1","title":"Benchmark EXPLAIN ANALYZE on cold cache","completed":true},{"id":"sub-2","title":"Implement partial index on active ticket states","completed":true},{"id":"sub-3","title":"Stress test connection pool saturation (pgbouncer)","completed":false}]'),

('MAS-102', 'Deploy Low-Latency WebSocket Event Multiplexer', 'Build bi-directional WebSocket broadcasting pipeline for zero-latency state sync across all active project sessions when ticket cards are moved.', 'in_progress', 'high', 'backend', 'user_me', 'user_omi', 5, 12.0, 4.0, 8.0, '2026-10-28', '[{"id":"sub-4","title":"Design unified JSON event protocol","completed":true},{"id":"sub-5","title":"Implement channel-based heartbeat and reconnection","completed":true},{"id":"sub-6","title":"Broadcast payload deduplication benchmark","completed":false}]'),

('MAS-103', 'Dynamic RBAC Matrix & Granular Permission Governance', 'Enable Alfred (Owner) to dynamically define custom roles (e.g. QA, Designer) with toggleable bitmask permissions and instant access evaluation.', 'in_review', 'high', 'security', 'user_me', 'user_alfred', 5, 10.0, 1.0, 9.0, '2026-10-27', '[{"id":"sub-7","title":"Database schema for dynamic roles & permission flags","completed":true},{"id":"sub-8","title":"Express middleware permission enforcement hook","completed":true},{"id":"sub-9","title":"Alfred Owner role management UI console","completed":true}]'),

('MAS-104', 'Developer Workload Matrix & Pending Items Tracker', 'Deliver real-time visibility into active vs pending workloads per team member (Alfred, Omi, Me) with capacity bars and bottleneck alerts.', 'todo', 'high', 'frontend', 'user_omi', 'user_me', 5, 8.0, 8.0, 0.0, '2026-11-02', '[{"id":"sub-10","title":"Aggregate pending tickets per assignee","completed":false},{"id":"sub-11","title":"Calculate capacity ratio (assigned hrs vs sprint cap)","completed":false},{"id":"sub-12","title":"Visual overload warning indicator (>120% cap)","completed":false}]'),

('MAS-105', 'In-Built Instant Messaging (Channels, DMs & Ticket Threads)', 'Native Slack/Discord-grade chat system supporting project channels (#engineering, #general), direct messages, and ticket-level discussion threads.', 'in_progress', 'medium', 'frontend', 'user_me', 'user_alfred', 8, 14.0, 5.0, 9.0, '2026-10-29', '[{"id":"sub-13","title":"Channel list and 1-on-1 DM switcher","completed":true},{"id":"sub-14","title":"WebSocket message dispatch and unread counts","completed":true},{"id":"sub-15","title":"Markdown code snippet preview & mentions (@Alfred)","completed":false}]'),

('MAS-106', 'Transactional Email Dispatch & Live Sandbox Inspector', 'Engineered email notification triggers for assignments, status transitions, and urgent mentions with an in-app live HTML preview drawer.', 'todo', 'medium', 'backend', 'user_omi', 'user_me', 3, 6.0, 6.0, 0.0, '2026-11-04', '[{"id":"sub-16","title":"Compile responsive MJML/HTML email layouts","completed":false},{"id":"sub-17","title":"Event hook on ticket assignment & mention","completed":false},{"id":"sub-18","title":"Live in-app email sandbox inspector viewer","completed":false}]'),

('MAS-107', 'Containerized Kubernetes Helm Chart & CI/CD Pipeline', 'Package Project Master for automated zero-downtime rolling deployments on Scalex.io cloud infrastructure.', 'backlog', 'medium', 'devops', 'user_alfred', 'user_omi', 5, 10.0, 10.0, 0.0, '2026-11-10', '[{"id":"sub-19","title":"Multi-stage lightweight alpine Dockerfile","completed":false},{"id":"sub-20","title":"Helm chart with ConfigMaps and Secrets","completed":false}]'),

('MAS-108', 'Enterprise Audit Trail & Mutation Replay Log', 'Record cryptographically verifiable mutation logs for compliance and instant change attribution across all records.', 'done', 'low', 'security', 'user_alfred', 'user_alfred', 3, 6.0, 0.0, 6.0, '2026-10-24', '[{"id":"sub-21","title":"Log event schema with user id and timestamp","completed":true},{"id":"sub-22","title":"Append-only log storage and query interface","completed":true}]')
ON CONFLICT (id) DO NOTHING;

-- Seed Messages
INSERT INTO messages (id, channel, sender_id, recipient_id, ticket_id, content, created_at)
VALUES
('msg-1', 'engineering', 'user_alfred', NULL, NULL, 'Team, Project Master is now initialized under scalex.io. Real-time PostgreSQL ticket matrix and WebSocket engine are active.', NOW() - INTERVAL '2 hours'),
('msg-2', 'engineering', 'user_omi', NULL, NULL, '@Alfred @Me I am optimizing the PostgreSQL query planner on MAS-101. Estimated completion by tomorrow morning.', NOW() - INTERVAL '90 minutes'),
('msg-3', 'engineering', 'user_me', NULL, NULL, '@Omi WebSocket event multiplexer is hooked in. Sub-millisecond ticket moves are syncing seamlessly across clients!', NOW() - INTERVAL '45 minutes'),
('msg-4', NULL, 'user_alfred', 'user_me', NULL, 'Sahil, make sure Alfred has full authority to define custom roles in the RBAC settings panel.', NOW() - INTERVAL '30 minutes'),
('msg-5', NULL, 'user_me', 'user_alfred', NULL, 'Understood Alfred! Dynamic role creation with custom permissions is already wired into the Owner console.', NOW() - INTERVAL '20 minutes')
ON CONFLICT (id) DO NOTHING;

-- Seed Notifications
INSERT INTO notifications (id, user_id, type, title, message, ticket_id, is_read, created_at)
VALUES
('notif-1', 'user_me', 'assignment', 'Assigned: MAS-102', 'Alfred assigned you to "Deploy Low-Latency WebSocket Event Multiplexer"', 'MAS-102', FALSE, NOW() - INTERVAL '1 hour'),
('notif-2', 'user_omi', 'mention', 'Mentioned in #engineering', 'Alfred: "@Alfred @Me I am optimizing the PostgreSQL query planner on MAS-101"', 'MAS-101', FALSE, NOW() - INTERVAL '90 minutes'),
('notif-3', 'user_alfred', 'status_change', 'MAS-103 In Review', 'Me moved MAS-103 "Dynamic RBAC Matrix" to In Review', 'MAS-103', TRUE, NOW() - INTERVAL '3 hours')
ON CONFLICT (id) DO NOTHING;

-- Seed Email Logs (Live Email Sandbox)
INSERT INTO email_logs (id, recipient_email, recipient_name, subject, html_content, trigger_event, sent_at)
VALUES
('email-1', 'sahil@scalex.io', 'Me (Sahil)', '[ScaleX Project Master] You were assigned to MAS-102', '<h2>ScaleX Project Master</h2><p>Hi <b>Sahil</b>,</p><p>Alfred has assigned you to ticket <b>MAS-102: Deploy Low-Latency WebSocket Event Multiplexer</b>.</p><p><b>Priority:</b> HIGH<br><b>Estimated Hours:</b> 12.0h<br><b>Target Due Date:</b> 2026-10-28</p><p><a href="#ticket/MAS-102" style="background:#0284c7;color:#fff;padding:8px 16px;border-radius:6px;text-decoration:none;">View Ticket in Real-Time</a></p>', 'assignment', NOW() - INTERVAL '1 hour'),
('email-2', 'omi@scalex.io', 'Omi', '[ScaleX Project Master] You were assigned to MAS-101', '<h2>ScaleX Project Master</h2><p>Hi <b>Omi</b>,</p><p>Alfred has assigned you to critical ticket <b>MAS-101: Architect High-Throughput PostgreSQL Indexing Strategy</b>.</p><p><b>Priority:</b> CRITICAL<br><b>Estimated Hours:</b> 16.0h<br><b>Target Due Date:</b> 2026-10-30</p><p><a href="#ticket/MAS-101" style="background:#0284c7;color:#fff;padding:8px 16px;border-radius:6px;text-decoration:none;">View Ticket in Real-Time</a></p>', 'assignment', NOW() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;
