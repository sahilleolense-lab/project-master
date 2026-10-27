# ScaleX Bulk Fuel & Fluid Logistics Management System
**ScaleX Labs Prototype Workstream: `diesel_fuel` (LOI §4.2)**  
*Full-Stack & QA Lead: Sahil · Database & Audit Ledger Architect: Omkar Tillu ("Omi") · Executive Sponsor: Dr. Alfred Latigo*

---

## 1. What Does This Project Do?

### 1.1 Executive Overview
The **ScaleX Bulk Fuel Management System** is an automated fluid logistics, inventory tracking, and anti-theft reconciliation platform engineered for commercial transport fleets, heavy equipment depots, mining machinery fueling stations, and remote generator microgrids. Commercial diesel is high-value liquid capital; organizations consuming 50,000 to 250,000+ liters monthly routinely suffer 5% to 12% in unaccounted "shrinkage" caused by short-deliveries from tanker haulers, pump meter drift, unmetered manual jerrycan siphoning, and delayed paper logbooks.

The ScaleX Bulk Fuel platform provides millimeter-accurate hydrostatic and ultrasonic tank level monitoring, enforces RFID wireless vehicle nozzle authorization, calculates automated inventory reconciliation down to the single liter, and triggers instant alerts for sudden drops or siphoning events.

### 1.2 Core Technical Capabilities
1. **Millimeter-Precision Tank Level & Strapping Calculation**:
   - Ingests liquid level height (mm) from magnetostrictive and ultrasonic tank depth probes (compatible with Veeder-Root, OPW, and Piusi hardware).
   - Dynamically calculates true volume using non-linear strapping tables across horizontal cylindrical tanks with dished ends and vertical bulk silos.
   - Temperature volume compensation: Corrects raw volume to standard density at 15°C (59°F) complying with ASTM/API petroleum standards, eliminating temperature expansion/contraction calculation errors.

2. **RFID Nozzle Authorization & Dispensing Ledger**:
   - Wireless RFID collar reader installed on vehicle fuel inlet tags (no fuel pump activates unless an authorized fleet asset is within 5 centimeters of the nozzle).
   - Automated digital pump log: Captures dispenser ID, vehicle ID, driver ID, timestamp, starting odometer reading, and exact liters dispensed.

3. **Automated Anti-Shrinkage & Delivery Reconciliation Engine**:
   - Reconciles every fuel tanker bulk drop by comparing supplier delivery invoice quantities against measured automated tank level rise before and after delivery settling.
   - Mathematical balancing equation:
     $$\text{Variance} = (\text{Opening Physical Stock} + \text{Invoiced Deliveries}) - (\text{Closing Physical Stock} + \text{Total Metered Dispenses})$$
   - Discrepancy threshold alert: If unaccounted variance exceeds 0.5% of throughput, an audit investigation ticket is automatically spawned in Project Master.

4. **Off-Hours Siphon & Leak Detection**:
   - Background anomaly monitor that watches tank levels during non-operational hours (e.g. 10:00 PM – 5:00 AM).
   - Rapid level drop (> 25 liters/min when all pump meters are closed) triggers an emergency security alert over WebSocket and sends high-priority notifications to Dr. Alfred Latigo and depot security officers.

---

## 2. Current Progress & Milestones

### 2.1 Project Status: Phase 2 Operational Prototype (Sprint 3)
- **Overall Completion**: **80%** of Core Logic & Project Master Interface.
- **Sprint Lead**: Sahil (Full-Stack & Discrepancy UI) & Omkar Tillu (Database & Audit Ledger).

### 2.2 Completed Milestones
- [x] **Relational Schema for Fuel Transactions**: Designed tables for storage tanks, pump meters, RFID vehicle whitelist, and immutable dispensing audit ledger (`server/db/schema.sql`).
- [x] **Mathematical Volume Strapping Table**: Algorithmic converter translating liquid millimeter depth into exact liters across diverse tank geometries.
- [x] **Project Master Kanban Tickets**:
  - `FUEL-201`: Automated Daily Fuel Reconciliation & Anti-Shrinkage Ledger (Assigned to Sahil · In Progress · 12h estimated).
  - `FUEL-202`: Ultrasonic Tank Level Sensor Telemetry & Ingestion (Assigned to Omkar Tillu · Done · 14h estimated).
- [x] **Live Real-Time Simulation**: Mock fuel tank telemetry generating dynamic dispenses, delivery drops, and tank volume telemetry in the operations hub.
- [x] **Discrepancy Reporting & Email Sandbox**: Automated reconciliation summary emails generated and inspectable inside Project Master's live Email Sandbox.

### 2.3 In-Flight Sprint Tasks
- [ ] **Automated End-of-Day PDF Report Generator**: Nightly reconciliation summary exported with variance graph and signed operator digital stamp.
- [ ] **Fleet Vehicle Efficiency Matrix**: Liters-per-kilometer / Liters-per-engine-hour analytics flagging equipment with failing fuel injectors or suspected fuel diversion.

### 2.4 Remaining Backlog & Roadmap
1. **Multi-Depot Geographic Fleet Map**: Real-time regional fuel depot map displaying fuel availability across remote quarry, construction, and logistics depots.
2. **Bulk Supplier EDI Integration**: Electronic Data Interchange (EDI) bridge to automatically re-order diesel fuel when tank volume drops below 25% safety reserve.

---

## 3. How Will It Be Published & Deployed?

### 3.1 Publishing Architecture
The Bulk Fuel Management System deploys across **On-Premise Depot Hardware** and **ScaleX Cloud Services**:

```
+-------------------------------------------------------------------------+
|                               FUEL DEPOT                                |
|  [Magnetostrictive Probe]  +  [Dispenser Flow Meter]  +  [RFID Nozzle]  |
|                                     |                                   |
|                        RS-485 / Modbus Industrial Loop                  |
|                                     v                                   |
|                     [Depot Edge Gateway Appliance]                      |
|                     - Docker: scalex/fuel-depot-node                    |
|                     - Local SQLite Transaction Buffer                   |
|                     - Offline Dispense Validation                       |
+-------------------------------------|-----------------------------------+
                                      | Secure TLS 1.3
+-------------------------------------v-----------------------------------+
|                            SCALEX CLOUD HUB                             |
|                    AWS / DigitalOcean Cloud Services                    |
|                    - Real-Time Inventory Reconciliation API             |
|                    - PostgreSQL 16 Immutable Audit Log                  |
|                    - ScaleX Project Master WebSocket Multiplexer        |
+-------------------------------------|-----------------------------------+
                                      |
+-------------------------------------v-----------------------------------+
|                        PUBLISHED CLIENT INTERFACES                      |
|   1. Depot Operator Web & Tablet PWA (Chrome / Safari / Edge)           |
|   2. ScaleX Project Master Operational Matrix (LOI §4 Stream)          |
|   3. Fleet Comptroller Monthly Audit Dashboard                          |
+-------------------------------------------------------------------------+
```

### 3.2 Deployment Strategy & Packaging
1. **Depot Gateway Appliance**:
   - Packaged as a standalone Linux service / container image for DIN-rail IoT gateways installed inside the depot fuel control cabinet.
   - Built with fail-safe architecture: if cloud internet drops, the depot controller caches up to 10,000 vehicle transactions locally and pushes them automatically upon reconnection with zero duplicate records.

2. **Cloud Reconciliation SaaS**:
   - Multi-tenant cloud backend published under **`fuel.scalex.io`** and integrated directly into **`Project Master`** under the Bulk Fuel workstream.
   - Managed PostgreSQL 16 database with continuous backups and audit logging compliant with international corporate governance standards.

3. **Client Distribution & PWA**:
   - Responsive Progressive Web Application (PWA) installable on field Android and iOS tablets used by fuel attendants.
   - Zero app-store approval lag: instantaneous updates delivered over-the-air through modern web service workers.
