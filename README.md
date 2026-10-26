# ⚡ PROJECT MASTER // ScaleX.io

> **Next-Generation Real-Time Engineering Project & Operations Matrix**  
> Built for **ScaleX.io** (`scalexlabs-io`) to outperform Jira in execution speed, developer experience, and real-time multiplayer clarity.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Tier (Reactive Single-Page Application)"]
        UI["High-Velocity UI (index.html)"]
        KANBAN["6-Stage Real-Time Kanban Board"]
        WORKLOAD["Member Workload & Pending Items Matrix"]
        ESTIMATES["Completion Estimates & Velocity Engine"]
        ROLES["Alfred's Dynamic RBAC Governance Console"]
        IM["Embedded Team IM (Channels & DMs)"]
        EMAIL_BOX["Live Email Sandbox & Inspector Studio"]
    end

    subgraph Server ["Core Backend Tier (Node.js & Express)"]
        API["REST Gateway (server/index.js)"]
        WS["WebSocket Event Multiplexer (server/services/websocket.js)"]
        AUTH["Role & Persona Switcher (server/routes/auth.js)"]
        TICKETS["Agile State Engine (server/routes/tickets.js)"]
        METRICS["Capacity & Bottleneck Analyzer (server/routes/workloads.js)"]
        NOTIFIER["Transactional Email & Alert Dispatcher (server/services/emailService.js)"]
    end

    subgraph Database ["Data & Persistence Tier"]
        PG["PostgreSQL 16 Connection Pool (server/db/schema.sql)"]
        EMBEDDED["ScaleX Dual-Engine Zero-Config Relational Store"]
    end

    UI <--> API
    UI <--> WS
    API --> AUTH
    API --> TICKETS
    API --> METRICS
    API --> NOTIFIER
    API --> PG
    API -.-> EMBEDDED
```

---

## 👥 Pre-Configured Roles & Team Matrix

Project Master is pre-configured with the core ScaleX engineering leadership and supports 1-click persona switching:

| Member | System Role | Title | Core Privileges & Responsibilities |
| :--- | :--- | :--- | :--- |
| **Alfred** | `Owner` 👑 | System Owner & Architect | Complete workspace governance, authority to define custom roles, configure granular bitmask permissions, manage members, and configure notification triggers. |
| **Omi** | `Developer` ⚡ | Senior Core Systems Engineer | Complete engineering capabilities: ticket creation, estimations, time logging, sprint transitions, and team IM channels. |
| **Me (Sahil)** | `Developer` 🚀 | Full-Stack Lead Developer | Complete engineering capabilities with identical developer privileges and full execution access. |

### 🛡️ Dynamic Role Governance (Alfred's Owner Portal)
Alfred can dynamically create new organizational roles (e.g. *QA Specialist*, *Product Owner*, *Client Auditor*) and toggle granular capability flags:
- `can_create_ticket`, `can_edit_ticket`, `can_delete_ticket`
- `can_manage_roles`, `can_manage_users`, `can_assign_ticket`
- `can_manage_sprints`, `can_send_messages`, `can_configure_settings`

---

## ⚡ Key Capabilities (Better Than Jira)

### 1. Zero-Lag Real-Time Tickets
- 6-Stage Kanban columns: `Backlog` ➔ `To Do` ➔ `In Progress` ➔ `In Review` ➔ `Blocked` ➔ `Done`.
- Drag-and-drop or instant status advancement.
- Subtask checklists with live completion progress bars.
- Instant WebSocket event propagation across all active browser sessions without reloads.

### 2. Team Member Workload & Pending Items Matrix
- Visual capacity meters measuring allocated hours against standard 40h sprint capacity.
- Clear separation between active in-flight tasks and pending queue per member.
- Automated bottleneck alerts (e.g. stalled blocked tickets or overloaded concurrency).

### 3. Task Completion Estimates & Time Logging
- Original estimate tracking with automated remaining hours recalculation.
- 1-click time logging buttons (`+30m`, `+1h`, `+2h`).
- Sprint velocity and delivery health indicators (`On Track`, `At Risk`, `Overdue`).

### 4. Built-In Real-Time Messaging (IM)
- Native team channels: `#engineering`, `#general`.
- 1-on-1 Direct Messages between Alfred, Omi, and Me.
- Contextual ticket discussion threads with automatic `@mentions` parsing.

### 5. Transactional Email & Live Sandbox Studio
- Automated HTML transactional email dispatch on ticket assignments, status transitions, and mentions.
- **Live Email Sandbox Studio**: An in-app inspector drawer showing the actual rendered HTML emails sent for every event in real time.

### 6. Global Multi-Timezone Collaboration & World Clocks Strip
- **Live Ticking World Clocks**: Instant visibility into local time and core hours across countries:
  - 🇬🇧 **Alfred**: London, United Kingdom (`Europe/London`, GMT/BST)
  - 🇯🇵 **Omi**: Tokyo, Japan (`Asia/Tokyo`, JST UTC+9)
  - 🇮🇳 **Me (Sahil)**: Mumbai / Bangalore, India (`Asia/Kolkata`, IST UTC+5:30)
- **Status Indicators**: Real-time status indicators (🟢 Core Working Hours, 🟡 Flexible/Evening, 🌙 Deep Sleep / Off-Hours).
- **Golden Overlap Window Matrix**: An interactive 24-hour visual calculator highlighting the best 3-4 hour window where all team members have overlapping waking hours for standups and PR reviews.
- **Smart DM Timezone Banners**: Contextual banners in 1-on-1 chats warning if a teammate is currently sleeping or outside working hours.
- **On-the-Fly Timezone Configuration**: Easily update country, city, and working hours with real-time WebSocket sync.

---

## 🚀 Quickstart Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Platform
```bash
npm start
```
The server will initialize on `http://localhost:3000`.

### 3. Database Configuration
Project Master uses a **Dual-Engine Database Architecture**:
- **Live PostgreSQL 16**: If `DATABASE_URL` is configured or a local PostgreSQL instance is running on port 5432, Project Master connects automatically and runs migrations (`schema.sql` and `seed.sql`).
- **Zero-Config Embedded Engine**: If PostgreSQL is unreachable or running in an isolated environment, Project Master seamlessly activates an embedded relational store (`data/db.json`) ensuring immediate, error-free operation.

---

## 📦 API Reference

- `GET /api/health` — Platform telemetry & database connection status
- `GET /api/users` — Retrieve team members and active personas
- `GET /api/roles` — Retrieve all roles and permission bitmasks
- `POST /api/roles` — Create a custom role (Alfred Owner authority)
- `GET /api/tickets` — Retrieve real-time tickets with subtasks and estimations
- `POST /api/tickets` — Create a new engineering ticket
- `PUT /api/tickets/:id` — Update status, log hours, or check off subtasks
- `GET /api/workloads` — Compute team member pending items and capacity ratios
- `GET /api/messages` — Fetch channel messages, DMs, or ticket threads
- `POST /api/messages` — Send message with real-time WebSocket broadcast
- `GET /api/notifications` — Fetch user alerts
- `GET /api/notifications/emails` — Fetch dispatched email logs for the Sandbox Studio

---

## 🔒 License & Ownership
Copyright © 2026 **ScaleX.io** (`scalexlabs-io`). All rights reserved.
