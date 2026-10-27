# ScaleX.io Labs // Master Project Documentation & Prototype Summaries (`Docs.md`)

*Submitted in alignment with the Expression of Intent (LOI) to Dr. Alfred Latigo, Founder & Super Admin, ScaleX Labs*  
*Prepared by: Omkar Tillu ("Omi") & Sahil · Locations: Mumbai, India (IST) & Chicago, USA (CST)*

---

## 🏛️ Executive Summary & LOI Alignment

Following our formal **Expression of Intent (LOI)** submitted on 25 October 2026, this master documentation repository establishes the complete technical foundation, progress metrics, and publishing roadmaps for all projects undertaken by the two-person engineering team for **ScaleX Labs** (`scalex.io`).

Our shared mission is to translate Dr. Alfred Latigo's vision, domain expertise, and civic/industrial methodologies into high-performance, enterprise-grade production software. By operating across a coordinated transatlantic relay between **Chicago, USA (CST 🇺🇸)** and **Mumbai, India (IST 🇮🇳)**, we maintain **18 hours of continuous, daily development velocity** with zero downtime.

---

## 📊 Master Prototype Summary Matrix

Below is the consolidated executive overview of all 5 ScaleX prototype workstreams as defined in Section 4 of the Expression of Intent:

| # | Prototype Workstream | Project Directory | What Does It Do? | Current Progress | How Will It Be Published? |
| :-: | :--- | :--- | :--- | :-: | :--- |
| **1** | **🪨 Crusher Management System** (`crusher_mgmt`) | [`docs/01-crusher-management/`](01-crusher-management/PROJECT_SUMMARY.md) | High-throughput industrial IoT telemetry ingestion (vibration harmonics FFT, bearing temperatures, hydraulic Closed Side Setting, motor kW load) with automated emergency shutdown triggers to prevent catastrophic mechanical failures in mining and aggregate quarries. | **75% Complete**<br>*(Phase 2 Active Development)* | Hybrid Edge-to-Cloud: Dockerized agent on industrial edge gateways (Modbus/RS485) + Cloud API on AWS/DigitalOcean Kubernetes (`crusher.scalex.io`) + Project Master matrix. |
| **2** | **⛽ Bulk Fuel Management System** (`diesel_fuel`) | [`docs/02-bulk-fuel-management/`](02-bulk-fuel-management/PROJECT_SUMMARY.md) | Fluid logistics inventory tracking and automated anti-shrinkage reconciliation. Captures millimeter tank depth with ASTM 15°C temperature volume compensation, enforces RFID vehicle nozzle authorization, and detects siphoning/theft. | **80% Complete**<br>*(Phase 2 Prototype)* | Dual-Cloud & Depot Hub: On-premise depot controller connecting to flow meters + SaaS platform at `fuel.scalex.io` + Progressive Web App (PWA) with offline barcode scan for pump attendants. |
| **3** | **🏛️ Property Registration & Tax** (`property_tax`) | [`docs/03-property-registration-tax/`](03-property-registration-tax/PROJECT_SUMMARY.md) | Civic spatial data infrastructure and municipal cadastral registry. Maps parcel GPS boundary polygons via PostGIS, maintains an immutable land title transfer ledger, and computes fair, algorithmic property tax assessments. | **70% Complete**<br>*(Phase 2 Prototype)* | Sovereign Government Cloud (AWS GovCloud / Regional Sovereign Cluster) + Citizen self-service portal at `property.scalex.io` + Municipal Registrar desktop Intranet with 2FA/biometrics. |
| **4** | **📐 Archmaster CAD Platform** (`archmaster`) | [`docs/04-archmaster-cad/`](04-archmaster-cad/PROJECT_SUMMARY.md) | Cloud architectural blueprint vault and visual vector drawing diff engine. Parses complex DWG/DXF drawings client-side via WebAssembly, visually highlighting additions in green, deletions in red, and modifications in amber. | **65% Complete**<br>*(Phase 2 Prototype)* | High-Performance Web & Desktop Hybrid: WebAssembly client at `archmaster.scalex.io` + Cross-platform Electron desktop client (macOS/Windows) for offline job trailer use + Encrypted S3/R2 vault. |
| **5** | **⚡ ScaleX Core Platform & Project Master** (`scalex_core`) | [`docs/05-scalex-core-platform/`](05-scalex-core-platform/PROJECT_SUMMARY.md) | The centralized real-time operating system managing all ScaleX engineering work. Features a 6-stage Kanban board, Linear/Jira-style Left Sidebar, floating hover details preview cards, live world clocks with CST ⇄ IST Golden Overlap, and LOI §5 daily standups. | **95% Complete**<br>*(v2.4 Enterprise Production-Ready)* | Cloud-native Docker container on Kubernetes (`projectmaster.scalex.io`) + Single-click macOS `.command` launcher + Cross-platform `./start.sh` runner + Dual-Engine database (Postgres 16 + `data/db.json`). |

---

## 📁 Repository Documentation Directory Structure

To ensure thorough organization for evaluation by Omkar Tillu ("Omi") and Dr. Alfred Latigo, the documentation is divided into dedicated subdirectories with standalone technical deep-dives:

```
docs/
├── Docs.md                                   <-- [This File] Master Executive Architecture & Project Index
├── README.md                                 <-- Mirror index for GitHub documentation preview
├── 01-crusher-management/
│   └── PROJECT_SUMMARY.md                    <-- Detailed Spec: Sensors, Algorithms, Progress, Edge/Cloud Architecture
├── 02-bulk-fuel-management/
│   └── PROJECT_SUMMARY.md                    <-- Detailed Spec: Strapping Tables, Anti-Shrinkage, RFID Dispensing, PWA
├── 03-property-registration-tax/
│   └── PROJECT_SUMMARY.md                    <-- Detailed Spec: PostGIS Cadastral Ledger, Algorithmic Tax Engine, GovCloud
├── 04-archmaster-cad/
│   └── PROJECT_SUMMARY.md                    <-- Detailed Spec: WebAssembly DXF Parser, Visual Vector Diff, Cloud Vault
└── 05-scalex-core-platform/
    └── PROJECT_SUMMARY.md                    <-- Detailed Spec: Left Sidebar UI, Hover Tooltip Engine, Dual-Engine DB, Real-Time Sync
```

---

## 🤝 Transatlantic Team Collaboration Framework (CST ⇄ IST)

A central pillar of our Expression of Intent is our distributed development strategy, uniting team members across different continents and time zones:

```
+--------------------------------------------------------------------------------------------------+
|                                    GLOBAL TEAM STRUCTURE                                         |
+--------------------------------------------------------------------------------------------------+
|  Dr. Alfred Latigo     |  Founder & Super Admin (Owner)    |  Chicago, IL, USA (CST 🇺🇸 / UTC-5)   |
|  Sahil                 |  Full-Stack & QA Lead             |  Chicago, IL, USA (CST 🇺🇸 / UTC-5)   |
|  Omkar Tillu ("Omi")   |  Lead Developer & Core Architect  |  Mumbai, MH, India (IST 🇮🇳 / UTC+5:30)|
+--------------------------------------------------------------------------------------------------+
```

### The 24-Hour Golden Overlap Collaboration Matrix
Due to the 10.5–11.5 hour time difference between Chicago and Mumbai, Project Master incorporates the **Golden Overlap Matrix**:

$$\text{Golden Overlap Window} = \mathbf{09:00\text{ AM} - 12:00\text{ PM CST}} \iff \mathbf{07:30\text{ PM} - 10:30\text{ PM IST}}$$

### Continuous 18-Hour Daily Progress Relay
1. **Phase 1: Mumbai Engineering Shift (09:00 - 18:00 IST)**:  
   Omkar builds core backend services, database schemas, and IoT ingestion algorithms while North America rests.
2. **Phase 2: The Golden Overlap Window (19:30 - 22:30 IST ⟷ 09:00 - 12:00 CST)**:  
   Live collaborative synchronization: Omkar, Sahil, and Dr. Latigo meet via the integrated Instant Messaging drawer to conduct architectural reviews, merge Pull Requests, and discuss LOI priorities.
3. **Phase 3: Chicago Engineering Shift (09:00 - 18:00 CST)**:  
   Sahil conducts end-to-end frontend integration, automated QA verification, UI styling, and client-facing workflows while India rests.
4. **Outcome**: Continuous **18 hours of forward engineering velocity every single day**, cutting product delivery cycles in half.

---

## 📋 Daily Engineering Deliverables Protocol (LOI Section 5)

Section 5 of the Expression of Intent establishes an uncompromising commitment to transparent, structured daily updates. Project Master automates this directly through the emerald **`Daily Standup`** launcher:

1. **Completed Today**: Verifiable list of closed tickets, code merged, and prototype algorithms finalized.
2. **Tomorrow's Focus**: Specific backlog items and sprint targets queued for the next working shift.
3. **Blockers & Risks**: Immediate notification of hardware sensor dependencies, external API limitations, or cross-timezone handoff blockers.
4. **Logged Hours & Burn**: Exact time tracking against estimated sprint capacity.

Submitting a standup broadcasts a real-time WebSocket event (`DAILY_UPDATE_SUBMITTED`), updates the **Daily Progress Feed**, and sends an automated HTML notification email to Dr. Alfred Latigo via the **Email Sandbox**.

---

## ⚡ Technical Stack & Architecture

- **Frontend**: Single-Page Application (SPA) with Linear/Jira Enterprise Left-Sidebar layout, High-Definition Floating Hover Details Tooltip Card, 6-Stage Kanban Board, live World Clocks strip, Instant Messaging Drawer, and Live Email Sandbox.
- **Backend API**: Node.js 20+ with Express 5 REST endpoints and WebSocket (`ws://`) real-time multiplexer.
- **Persistence Layer**: **Dual-Engine Architecture**:
  - *Engine A*: Native PostgreSQL 16 with composite indexes, foreign key constraints, and hypertable partitions.
  - *Engine B*: Zero-configuration Embedded Relational Store (`data/db.json`) guaranteeing 100% operational uptime in local offline environments.
- **Security & RBAC**: Dynamic Role-Based Access Control matrix governed by Super Admin (Dr. Alfred Latigo).

---

## 🎯 Interview & Evaluation Cheat Sheet for Sahil

When walking Dr. Alfred Latigo and Omkar Tillu through the platform, emphasize these core architectural accomplishments:

1. **"How does Project Master align with the Letter of Intent?"**  
   *Answer:* It directly materializes Sections 1 through 5 of our LOI—providing dedicated tracking for all 5 ScaleX prototypes (§4), automating the structured daily deliverables protocol (§5), and managing our transatlantic collaboration relay (§2).
2. **"How do we prevent communication silos between Chicago and Mumbai?"**  
   *Answer:* Through the **Golden Overlap Window** (`09:00–12:00 CST ⇄ 19:30–22:30 IST`), backed by live world clocks in the top bar, real-time Instant Messaging channels, and automated daily standup broadcasting.
3. **"What happens if there's no PostgreSQL instance available on a client machine?"**  
   *Answer:* Project Master's **Dual-Engine Architecture** seamlessly falls back to the embedded relational store (`data/db.json`) with zero configuration, allowing immediate offline demonstration.
4. **"What user experience enhancements were added?"**  
   *Answer:* Modern enterprise Left Sidebar (views, prototype filters, project actions), floating hover preview cards showing full specifications and burn hours, keyboard shortcuts (`C` for new ticket), and User ID/Password authentication for Dr. Latigo, Omi, and Sahil.
