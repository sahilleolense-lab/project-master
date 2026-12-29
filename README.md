# ⚡ SCALEX.IO // PROJECT MASTER
### Real-Time Engineering Operations Matrix & Prototype Delivery Hub

[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![WebSockets](https://img.shields.io/badge/WebSockets-Real--Time_Sync-6366F1)](./README.md)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](./docker-compose.yml)

> **Official Internal Platform for ScaleX Labs** (`scalex.io`)  
> Architected according to the **Letter of Intent (25 October 2026)** submitted by **Omkar Tillu** and **Sahil Kargutkar** to **Dr. Alfred Latigo**.  
> Designed to outperform Jira with sub-10ms execution, real-time WebSocket state distribution, multi-timezone cross-continental sync (Chicago CST ⇄ Mumbai IST), and dedicated prototype workstream hubs.

---

## 🚀 How to Open and Run the App

You have 3 easy ways to launch and open the app:

### Option 1: 1-Click Launch on macOS (Recommended)
Simply **double-click** the included launcher file in Finder:
```
PROJECT_MASTER.command
```
*This automatically sets your PATH, boots the Node server, and opens your browser directly to `http://localhost:3000`.*

### Option 2: Run via Terminal Shell Script
```bash
git clone https://github.com/sahilleolense-lab/project-master.git
cd project-master
./start.sh
```
*Automatically boots the server and opens `http://localhost:3000` in your default browser.*

### Option 3: Standard NPM Start
```bash
npm start
```
*Then open your browser to [http://localhost:3000](http://localhost:3000).*

---

## 🔐 User Authentication & Login Credentials

Project Master features **User ID & Password Authentication** backed by PostgreSQL 16 Role-Based Access Governance. You can log in using either the User ID, alias, or work email:

| Team Member | Country & Timezone | User ID / Login | Default Password | Role & Authorities |
| :--- | :--- | :--- | :--- | :--- |
| **Dr. Alfred Latigo** | 🇺🇸 Chicago, IL (CST) | `alfred` or `alfred@scalex.io` | `ScaleX2026!` *(or `alfred123`)* | **Founder & Super Admin / Owner** 👑<br>• Full system governance & role creation<br>• Prototype assignment & standup review<br>• Bitmask privilege administration |
| **Omkar Tillu ("Omi")** | 🇮🇳 Mumbai, MH (IST) | `omkar` or `omi` or `omi@scalex.io` | `ScaleX2026!` *(or `omi123`)* | **Lead Developer & Core Architect** ⚡<br>• Complete engineering access<br>• Database partitioning & schema design<br>• High-concurrency telemetry streaming |
| **Sahil Kargutkar** | 🇺🇸 Chicago, IL (CST) | `sahil` or `sahil@scalex.io` | `ScaleX2026!` *(or `sahil123`)* | **Full-Stack Developer & QA Lead** 🚀<br>• Complete engineering access<br>• Frontend architecture & WebSocket sync<br>• Defect verification & end-to-end QA |

> **Pro-Tip for Demo & Interview:**  
> The Login modal includes a **1-Click Quick Demo Switcher**. Click on any team member card (Dr. Latigo, Omkar, or Sahil) to instantly auto-fill credentials and sign in.  
> You can sign out at any time using the **"Sign Out"** button in the top navigation header.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Client ["Client Tier (Reactive Single-Page Application)"]
        BRAND["ScaleX.io Header & Official SVG Brandmark"]
        CLOCKS["Live CST (Chicago) ⇄ IST (Mumbai) World Clocks"]
        HUB["Daily Operations Hub (5 Prototype Workstreams)"]
        KANBAN["6-Stage Real-Time Kanban Board"]
        STANDUP["Daily Progress Feed (LOI Section 5)"]
        WORKLOAD["Member Workload & Pending Items Matrix"]
        ESTIMATES["Sprint Estimates & Velocity Engine"]
        ROLES["Alfred's Dynamic RBAC Governance Console"]
        IM["Embedded Team IM (Channels & DMs)"]
        EMAIL_BOX["Live Email Sandbox & Inspector Studio"]
        AUTH_MODAL["Enterprise User ID & Password Gateway"]
    end

    subgraph Server ["Core Backend Tier (Node.js & Express)"]
        API["REST Gateway (server/index.js)"]
        WS["WebSocket Event Multiplexer (server/services/websocket.js)"]
        AUTH_ROUTER["Auth & Session Controller (server/routes/auth.js)"]
        STANDUP_ROUTER["Daily Standup Controller (server/routes/dailyUpdates.js)"]
        TICKETS["Agile State Engine (server/routes/tickets.js)"]
        METRICS["Capacity & Bottleneck Analyzer (server/routes/workloads.js)"]
        NOTIFIER["Transactional Email Dispatcher (server/services/emailService.js)"]
    end

    subgraph Database ["Data & Persistence Tier"]
        PG["PostgreSQL 16 Engine (server/db/schema.sql)"]
        EMBEDDED["ScaleX Dual-Engine Zero-Config Relational Store (data/db.json)"]
    end

    BRAND --> HUB
    HUB --> KANBAN
    KANBAN <--> API
    KANBAN <--> WS
    STANDUP <--> STANDUP_ROUTER
    AUTH_MODAL <--> AUTH_ROUTER
    API --> PG
    API -.-> EMBEDDED
```

---

## 💼 Aligned Daily Operations (ScaleX Labs Prototypes)

Directly mapped to Section 4 & 5 of the Letter of Intent:

### 1. 🪨 Crusher Management System (`crusher_mgmt`)
- Ingestion pipelines for rock crusher vibration and thermal telemetry.
- Preventative maintenance schedules and downtime diagnostics.
- Database partitioning for high-throughput sensor streams.

### 2. ⛽ Diesel Bulk Fuel Management (`diesel_fuel`)
- Ultrasonic tank depth sensor calibration and low-fuel thresholds.
- Flow meter telemetry reconciliation and anti-theft shrinkage audit logs.

### 3. 🏛️ Property Registration & Tax Collection (`property_tax`)
- Cadastral parcel boundary geometry and spatial queries.
- Algorithmic municipal tax valuation engine and deed issuance ledger.

### 4. 📐 Archmaster (`archmaster`)
- Multi-layer CAD blueprint vault and revision diffing.
- Offline-first cache sync for architectural schematics.

### 5. ⚡ ScaleX Core & RBAC Platform (`scalex_core`)
- Multi-tenant Role-Based Access Governance managed by Dr. Alfred Latigo.
- Chicago-to-Mumbai real-time WebSocket state multiplexing (<120ms sync).

### 6. 📋 Daily Standup Progress Feed (LOI Section 5)
- What completed today, what is next, blockers/risks, and logged hours.
- Live team-wide feed with real-time broadcast.

---

## 🌍 Cross-Timezone Collaboration: Chicago (CST) ⇄ Mumbai (IST)

- **Live Ticking Clocks**: Continuously updates local time in Chicago (Dr. Alfred Latigo & Sahil Kargutkar) and Mumbai (Omkar Tillu).
- **Active Shift Indicator**: Automatically highlights active working hours vs sleep/off-hours.
- **Golden Overlap Window**: Interactive 24-hour visual calculator displaying the daily 3–4 hour overlap window (typically 8:00 AM – 11:30 AM CST / 7:30 PM – 11:00 PM IST) for team syncs and code reviews.
- **Smart Timezone Banners**: Alerts you before sending instant messages if a teammate is in off-hours.

---

## 📦 API Endpoints Reference

- `POST /api/users/login` — Authenticate User ID / Email + password
- `GET /api/users` — Team members with CST/IST timezone metadata
- `GET /api/tickets` — Tickets filtered by prototype `project_id`, assignee, or priority
- `POST /api/tickets` — Create a new prototype engineering ticket
- `PUT /api/tickets/:id` — Update status, log hours (`+30m`, `+1h`, `+2h`), check subtasks
- `GET /api/daily-updates` — Retrieve standup progress log (LOI §5)
- `POST /api/daily-updates` — Submit daily progress update with WebSocket broadcast
- `GET /api/workloads` — Capacity and pending items matrix for Dr. Latigo, Omkar, and Sahil
- `GET /api/roles` & `POST /api/roles` — Alfred's dynamic RBAC permission management
- `GET /api/messages` & `POST /api/messages` — Real-time team messaging (channels & 1-on-1 DMs)
- `GET /api/notifications/emails` — Dispatched transactional email logs for the Sandbox Studio

---

## 📤 Publishing & Local Setup

To clone and run locally from GitHub:

```bash
git clone https://github.com/sahilleolense-lab/project-master.git
cd project-master
npm install
npm start
```

Or launch the full stack with PostgreSQL 16 via Docker Compose:

```bash
docker compose up -d --build
```

---

## 🔒 License & Intellectual Property
Copyright © 2026 **ScaleX Labs** (`scalex.io`). Developed by **Omkar Tillu** and **Sahil Kargutkar** for **Dr. Alfred Latigo**.
