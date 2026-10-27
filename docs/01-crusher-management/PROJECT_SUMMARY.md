# ScaleX Crusher Management System (SCMS)
**ScaleX Labs Prototype Workstream: `crusher_mgmt` (LOI §4.1)**  
*Lead Architect: Omkar Tillu ("Omi") · Full-Stack & Telemetry Integration: Sahil · Executive Sponsor: Dr. Alfred Latigo*

---

## 1. What Does This Project Do?

### 1.1 Executive Overview
The **ScaleX Crusher Management System (SCMS)** is an industrial Internet of Things (IIoT) telemetry, predictive maintenance, and operational control platform engineered specifically for heavy quarry, aggregate processing, and mineral mining plants. Heavy jaw crushers, cone crushers, and impact crushers operate under violent mechanical stress; an undetected bearing seizure, eccentric bushing overheating, or tramp-iron obstruction causes catastrophic mechanical failure resulting in \$25,000 to \$80,000+ per hour in plant downtime, emergency crane rentals, and ruined mantles.

SCMS bridges the gap between field machinery and cloud intelligence by capturing high-frequency physical telemetry directly from crusher sensors, analyzing vibration harmonics in real-time, computing liner wear degradation curves, and providing plant operators and Dr. Latigo with instant operational visibility.

### 1.2 Core Technical Capabilities
1. **High-Frequency Vibration & Harmonic FFT Ingestion**:
   - Collects 3-axis accelerometer data (X, Y, Z planes) from the main frame, countershaft bearings, and eccentric drive.
   - Computes Fast Fourier Transforms (FFT) at the edge to isolate peak vibration amplitudes across 10 Hz to 5 kHz.
   - Detects bearing race pitting and gear backlash anomalies weeks before physical failure occurs.

2. **Thermal & Lubrication Pressure Monitoring**:
   - Continuous thermal telemetry on primary upper/lower bushings, pinion shaft bearings, and recirculating lube oil reservoirs.
   - Dual-threshold safety envelopes: 
     - *Warning Trigger*: Bearing temperature > 70°C or lube pressure < 1.8 bar.
     - *Emergency Auto-Trip Trigger*: Bearing temperature > 85°C or lube pressure < 1.2 bar (initiates automated interlock shutoff to save the \$120,000 main eccentric shaft).

3. **Hydraulic Closed Side Setting (CSS) & Mantle Wear Tracking**:
   - Monitors hydraulic bowl clamping pressure and linear transducer position measuring the crusher's Closed Side Setting (CSS) in millimeters.
   - Calculates volumetric throughput (tonnage per hour) correlated against cumulative motor kW consumption to predict mantle and concave liner wear progression without halting production for manual feeler-gauge inspection.

4. **Edge-to-Cloud Event Multiplexing**:
   - Ingests Modbus TCP/RTU and MQTT packets from on-premise industrial PLCs (Siemens, Allen-Bradley, Schneider).
   - Multiplexes normalized JSON payloads to Project Master's real-time WebSocket bus with sub-100ms latency.

---

## 2. Current Progress & Milestones

### 2.1 Project Status: Phase 2 Active Development (Sprint 4)
- **Overall Completion**: **75%** of MVP Core Architecture.
- **Sprint Lead**: Omkar Tillu (Core Pipeline) & Sahil (Telemetry Dashboard & Alerts).

### 2.2 Completed Milestones
- [x] **Relational & Time-Series Data Modeling**: Database schemas designed with hypertable partitions for high-throughput sensor telemetry in PostgreSQL 16 (`server/db/schema.sql`).
- [x] **Zero-Config Fallback Support**: Full query parity supported in Dual-Engine embedded store (`data/db.json`).
- [x] **IoT Sensor Simulation Engine**: Realistic industrial sensor mock generator streaming vibration (mm/s RMS), bearing temperatures (°C), and motor amperage (A).
- [x] **Project Master Integration**:
  - `CRUSH-101`: Real-Time Sensor Ingestion Pipeline for Cone Crushers (Assigned to Omkar Tillu · In Progress · 16h estimated).
  - `CRUSH-102`: Predictive Mantle & Concave Wear Degradation Algorithms (Assigned to Sahil · Testing / QA · 12h estimated).
- [x] **Threshold Alert Subsystem**: Automated trigger engine generating instant UI alert notifications and dispatches to the Email Sandbox when critical thresholds are breached.

### 2.3 In-Flight Sprint Tasks
- [ ] **FFT Harmonics Visualizer**: WebGL/Canvas spectrogram rendering vibration frequency spikes inside the Project Master interface.
- [ ] **Automated Emergency Tripping Protocol**: Software interlock signal relay over MQTT back to simulated PLC coil.

### 2.4 Remaining Backlog & Roadmap
1. **Offline-First Edge Cache**: SQLite local buffering on edge gateways to store up to 72 hours of telemetry during cellular / satellite ISP dropouts.
2. **Multi-Quarry Aggregate Dashboard**: Enterprise multi-site map overview enabling Dr. Latigo to benchmark efficiency across multiple mining facilities.

---

## 3. How Will It Be Published & Deployed?

### 3.1 Publishing Architecture
SCMS utilizes a **Hybrid Edge-to-Cloud Distributed Architecture**:

```
+-------------------------------------------------------------------------+
|                              QUARRY SITE                                |
|  [Cone Crusher Sensors] -> [Modbus/RS485] -> [Industrial Edge Gateway]  |
|                                                      |                  |
|                                       Docker: scalex/crusher-edge-agent |
|                                       - Buffer in SQLite                |
|                                       - Local Alert Relay               |
+------------------------------------------------------|------------------+
                                                       | TLS 1.3 / mTLS
+------------------------------------------------------v------------------+
|                              SCALEX CLOUD                               |
|                     AWS ECS / DigitalOcean Kubernetes                   |
|                     - Telemetry Ingestion Microservice                  |
|                     - PostgreSQL 16 / Timescale Partition               |
|                     - ScaleX Project Master WebSocket Multiplexer       |
+------------------------------------------------------|------------------+
                                                       |
+------------------------------------------------------v------------------+
|                          END-USER ACCESS CHANNELS                       |
|   1. Web Application: https://crusher.scalex.io                         |
|   2. Project Master Operations Hub (LOI §4 Prototype Workstream)        |
|   3. PWA Field Tablet App for Quarry Maintenance Engineers              |
+-------------------------------------------------------------------------+
```

### 3.2 Deployment Strategy & Packaging
1. **Edge Node Container (On-Premise Gateway)**:
   - Packaged as a multi-architecture Docker image (`linux/arm64` for Raspberry Pi CM4 / Siemens IOT2050, `linux/amd64` for industrial Advantech box PCs).
   - Automated deployment via balenaCloud or lightweight Ansible playbooks.
   - Zero-touch field commissioning: gateway scans QR code to automatically provision cryptographic tenant keys.

2. **Cloud Backend & Microservices**:
   - Containerized via Docker (`scalex-crusher-api:v2.4`).
   - Hosted on Kubernetes with Horizontal Pod Autoscaling (HPA) to scale ingestion nodes during peak operational shift hours.
   - Continuous Integration / Continuous Deployment (CI/CD) driven by GitHub Actions with automated unit tests and lint checks.

3. **Public & Customer Access**:
   - Web application published at **`crusher.scalex.io`** and directly accessible inside **`Project Master`** under the dedicated Crusher Management workstream filter.
   - Role-governed access: Plant Technicians (Telemetry Read-Only), Maintenance Leads (Acknowledge Alarms & Log Maintenance), and Executive Owner / Dr. Alfred Latigo (Global Multi-Site Governance).
