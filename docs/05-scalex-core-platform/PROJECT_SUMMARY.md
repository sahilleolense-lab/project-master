# ScaleX Core Platform & Project Master Engineering OS
**ScaleX Labs Prototype Workstream: `scalex_core` (LOI §4.5)**  
*Executive Owner & Super Admin: Dr. Alfred Latigo · Core Systems Architect: Omkar Tillu ("Omi") · Full-Stack & Delivery Lead: Sahil*

---

## 1. What Does This Project Do?

### 1.1 Executive Overview
The **ScaleX Core Platform & Project Master Engineering OS** is the centralized, real-time command-and-control backbone that unifies, monitors, and accelerates all software development and prototype streams across ScaleX Labs (`scalex.io`). Traditional off-the-shelf project management tools (such as Jira, Asana, or Monday.com) are rigid, lack domain context for industrial IoT telemetry, fail to support dual-engine database resilience, have no built-in cross-timezone transatlantic collaboration handoffs, and cannot natively enforce the structured daily deliverables required under Section 5 of the Expression of Intent.

Project Master acts as the mission-critical operating system for Dr. Alfred Latigo, Omkar Tillu, and Sahil—coordinating daily engineering execution across the **5 Core Prototypes** (Crusher Mgmt, Bulk Fuel, Property & Tax, Archmaster, and ScaleX Core), visualizing real-time team workloads to eliminate delivery bottlenecks, and providing instant multiplayer synchronization across the Chicago CST (USA) and Mumbai IST (India) time zones.

### 1.2 Core Technical Capabilities
1. **Modern Left-Sidebar Enterprise Workspace (Linear / Jira Enterprise)**:
   - Sticky **280px Left Sidebar** housing brand identity, the action launchpad, view navigation, prototype workstream filters, and quick project management actions.
   - **Action Launchpad**:
     - `+ New Ticket`: Instant modal trigger with global keyboard shortcut (`C` or `c`).
     - `Daily Standup`: One-click deliverable submission adhering to LOI Section 5.
   - **Views & Boards**: Interactive 6-Stage Kanban Board, LOI §5 Daily Progress Feed, Team Workload & Capacity Matrix, Sprint Estimates & Velocity Variance Tracker, and Dynamic Role Governance Matrix.
   - **Quick Action Launchers**: 1-click `My Assigned Tasks` filter, `Urgent & Blockers` filter, `Golden Overlap (CST ⇄ IST)` modal, `Team IM Chat` drawer, and `Email Sandbox` viewer.

2. **High-Definition Floating Hover Details Preview Card**:
   - Glassmorphic, floating preview card (`#hover-preview-card`) that dynamically appears when hovering over any ticket card or timezone clock.
   - Displays full ticket specification without truncation, velocity & burn progress bar (percentage, logged hours, estimated hours, remaining hours), subtask completion checklist (`✓` / `○`), assignee/reporter avatars with country flags, and target sprint deadlines.
   - Smart collision detection automatically flips and clamps the card to stay fully within the viewport.

3. **Transatlantic Cross-Timezone Collaboration Engine**:
   - Live multi-timezone world clocks strip displaying real-time local times for Dr. Alfred Latigo (Chicago CST 🇺🇸), Sahil (Chicago CST 🇺🇸), and Omkar Tillu (Mumbai IST 🇮🇳).
   - **The Golden Overlap Window Matrix**: Interactive 24-hour visualization calculating the optimal 3-hour collaborative sync window (**09:00 AM – 12:00 PM CST ⟷ 07:30 PM – 10:30 PM IST**), enabling an **18-hour continuous daily engineering relay**.

4. **LOI Section 5 Daily Engineering Deliverables Feed**:
   - Structured daily standup protocol where engineers submit completed work, upcoming focus, blockers/risks, and logged hours.
   - Real-time WebSocket broadcasting (`DAILY_UPDATE_SUBMITTED`) and immediate notification email simulation for Dr. Alfred Latigo.

5. **Dual-Engine Database Architecture (PostgreSQL 16 + Embedded Relational Store)**:
   - *Engine A (Native PostgreSQL 16)*: Connection pool with relational foreign keys, cascade triggers, and composite indexes.
   - *Engine B (Embedded Store `data/db.json`)*: Seamless fallback with 100% query parity when running in sandboxed local environments with zero external database dependencies.

6. **Real-Time Multiplayer Sync & Live Communication Suite**:
   - WebSocket multiplexer broadcasting live updates (`TICKET_CREATED`, `TICKET_MOVED`, `DAILY_UPDATE_SUBMITTED`, `CHAT_MESSAGE`).
   - Integrated Instant Messaging Drawer with channels (`#engineering`, `#prototypes`, `#general`) and direct DMs.
   - Live inspectable Email Sandbox capturing automated HTML notifications.

---

## 2. Current Progress & Milestones

### 2.1 Project Status: Production-Ready Enterprise Platform (Version 2.4 Enterprise)
- **Overall Completion**: **95%** of Core OS & Platform Infrastructure.
- **Project Leads**: Dr. Alfred Latigo (Executive Direction), Omkar Tillu (Architecture), Sahil (Full-Stack Implementation).

### 2.2 Completed Milestones
- [x] **Full Left-Sidebar Enterprise UI**: Completely rebuilt from top-heavy header layout to enterprise sidebar layout matching Linear and Jira Enterprise.
- [x] **High-Definition Floating Hover Details Engine**: Interactive glassmorphic tooltip card fully operational across Kanban tickets and timezone clocks.
- [x] **Global Keyboard Shortcuts**: One-key ticket creation (`C`), modal dismissal (`Esc`), and search navigation.
- [x] **Authentication & Role Governance Matrix**: User ID & Password gateway (`alfred`, `omkar`, `sahil`) with 1-click demo switcher and dynamic RBAC.
- [x] **Transatlantic Timezone Alignment**: Strictly enforced Dr. Alfred Latigo (Chicago CST 🇺🇸), Sahil (Chicago CST 🇺🇸), and Omkar Tillu (Mumbai IST 🇮🇳).
- [x] **LOI §5 Daily Deliverables Timeline**: Interactive standup posting, historical feed, and live email notifications.
- [x] **Git Repository & Remote Synchronization**: Fully committed and synchronized on GitHub on branch `main`.

### 2.3 In-Flight Sprint Tasks
- [ ] **Comprehensive Multi-Project Documentation Hub**: Full `docs/` folder structure detailing every prototype under ScaleX Labs.
- [ ] **Sprint Velocity Burndown Charts**: Historical velocity tracking comparing estimated sprint hours against actual burn rate across sprints.

### 2.4 Remaining Backlog & Roadmap
1. **Automated Weekly Investor & Stakeholder PDF Digest**: One-click generation of formatted executive summaries for Dr. Latigo to share with venture partners and civic clients.
2. **Native iOS & Android Mobile Companion Apps**: Push notifications for urgent blockers and mobile standup recording.

---

## 3. How Will It Be Published & Deployed?

### 3.1 Publishing Architecture
Project Master is designed for **High-Availability Cloud Hosting with Multi-Region Edge Caching**:

```
+-------------------------------------------------------------------------+
|                               USERS & TEAM                              |
|   Dr. Alfred Latigo (Chicago)  ·  Sahil (Chicago)  ·  Omkar Tillu (Mumbai)
|                                     |                                   |
|                     Cloudflare CDN / Edge Proxy                         |
|                     - Global Anycast DNS                                |
|                     - Full TLS 1.3 / SSL Termination                    |
|                     - HTTP/2 & WebSocket Upgrade                        |
+-------------------------------------|-----------------------------------+
                                      |
+-------------------------------------v-----------------------------------+
|                        PRODUCTION CLOUD ENVIRONMENT                     |
|                    AWS / DigitalOcean Kubernetes Cluster                |
|                    - Docker Container: scalex/project-master:v2.4       |
|                    - Node.js 20+ / Express 5 Real-Time Server           |
|                    - WebSocket Multiplexer (Live State Synchronization) |
+-------------------------------------|-----------------------------------+
                                      |
                         +------------+------------+
                         |                         |
                         v                         v
               [PostgreSQL 16 Cluster]   [data/db.json Fallback]
               - Primary Read/Write      - Embedded Zero-Config
               - Automated Daily Backups - Zero Downtime Guarantee
+-------------------------------------------------------------------------+
|                         PUBLISHED ACCESS CHANNELS                       |
|   1. Production Cloud Portal: https://projectmaster.scalex.io           |
|   2. Local Developer Shell: ./PROJECT_MASTER.command (macOS)            |
|   3. System Documentation: https://projectmaster.scalex.io/doc.html     |
+-------------------------------------------------------------------------+
```

### 3.2 Deployment Strategy & Packaging
1. **Cloud-Native Docker Container**:
   - Containerized via standard `Dockerfile` with multi-stage production builds for minimal image size (< 120MB).
   - Deployed on Kubernetes / AWS ECS with automated liveness and readiness health probes (`GET /api/health`).

2. **Continuous Integration & Delivery (CI/CD)**:
   - GitHub Actions pipeline triggering on every push to `main`:
     1. Syntax verification (`node -c client/src/app.js`).
     2. Automated unit testing.
     3. Docker image build and push to container registry.
     4. Zero-downtime rolling deployment to production servers.

3. **Local Desktop Executables**:
   - Mac Finder double-click launcher: **`PROJECT_MASTER.command`** (automatically starts server and launches `http://localhost:3000` in default browser).
   - Linux / Windows cross-platform runner: **`./start.sh`**.
