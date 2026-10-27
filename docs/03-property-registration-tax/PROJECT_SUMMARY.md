# ScaleX Municipal Cadastral & Algorithmic Property Tax Registry
**ScaleX Labs Prototype Workstream: `property_tax` (LOI §4.3)**  
*Lead Architect & GIS Specialist: Omkar Tillu ("Omi") · Full-Stack & Valuation Engine: Sahil · Executive Sponsor: Dr. Alfred Latigo*

---

## 1. What Does This Project Do?

### 1.1 Executive Overview
The **ScaleX Municipal Cadastral & Algorithmic Property Tax Registry** is a civic-tech spatial data infrastructure, land title recording, and algorithmic municipal revenue collection platform. Municipalities, provincial governments, and land administration boards in emerging and rapidly growing metropolitan regions face massive structural challenges: obsolete paper deed archives, duplicate land titles, ambiguous physical boundary demarcations, outdated manual property valuations, and widespread municipal property tax delinquency that starves local councils of civic infrastructure funding.

The ScaleX Property & Tax platform establishes an immutable, digital land title registry linked to GPS polygon coordinates, computes fair, mathematically rigorous property tax assessments using standardized valuation algorithms, and provides citizens and city assessors with a transparent, digital-first municipal portal.

### 1.2 Core Technical Capabilities
1. **Cadastral Spatial Parcel Mapping & GPS Boundary Ledger**:
   - Stores parcel boundary polygons in high-precision WGS84 coordinates.
   - Spatial geometry processing utilizing PostgreSQL with PostGIS extensions:
     - Exact square-meter surface area computation from vertex coordinates.
     - Automated topological boundary validation (detects overlapping boundary claims or illegal parcel encroachment).
   - Interactive GIS map canvas rendering colored zoning layers (residential, commercial, industrial, civic, agricultural).

2. **Immutable Land Ownership & Title Transfer History**:
   - Digital deed register recording legal parcel identifier (e.g. `PARCEL-CH-84920`), registered owner identification, survey beacon reference, title deed issue date, and registered mortgages/encumbrances.
   - Dual-authorization title transfer protocol: Any legal transfer of title requires cryptographic sign-off from both the Municipal Land Registrar and Executive Super Admin (Dr. Alfred Latigo).

3. **Algorithmic Property Tax Valuation Engine**:
   - Eliminates arbitrary, corrupt manual property appraisals by computing tax liabilities using an open, transparent algorithmic equation:
     $$\text{Assessed Tax} = \text{Land Area} \times \text{Zoning Base Rate} \times \text{Infrastructure Index} \times \text{Road Access Modifier} \times \text{Building Improvement Coefficient}$$
   - Variables accounted for:
     - *Zoning Base Rate*: Commercial (\$4.50/m²), Industrial (\$3.80/m²), Residential (\$1.20/m²), Agricultural (\$0.35/m²).
     - *Infrastructure Index*: Electricity grid connectivity, municipal water access, stormwater drainage (+10% to +35%).
     - *Road Access Modifier*: Paved tarmac frontage (1.25x), gravel road (1.0x), unpaved access (0.80x).

4. **Automated Billing, Payment Tracking & Delinquency Alerts**:
   - Automatically generates annual municipal tax demand notices with scannable QR verification codes.
   - Tracks paid vs. delinquent accounts with automated interest and penalty calculation compliant with municipal revenue statutes.

---

## 2. Current Progress & Milestones

### 2.1 Project Status: Phase 2 Operational Prototype (Sprint 4)
- **Overall Completion**: **70%** of Core GIS & Valuation Engine.
- **Sprint Lead**: Omkar Tillu (GIS Schema & Registry Engine) & Sahil (Valuation Logic & Assessment UI).

### 2.2 Completed Milestones
- [x] **Relational & Spatial Database Schema**: Structured parcel tables, boundary vertex JSON arrays, property ownership ledger, and annual tax assessment roll (`server/db/schema.sql`).
- [x] **Algorithmic Valuation Module**: Computational engine implementing multi-factor tax valuation formulas based on land zoning and infrastructure indices.
- [x] **Project Master Kanban Tickets**:
  - `PROP-301`: Algorithmic Property Valuation & Cadastral Assessment Engine (Assigned to Sahil · Done · 14h estimated).
  - `PROP-302`: Cadastral Parcel Spatial Boundary Verification (Assigned to Omkar Tillu · In Progress · 18h estimated).
- [x] **Role-Based Access Control Integration**: Municipal Tax Assessor and Land Registrar roles defined in Project Master's Dynamic Role Governance matrix.
- [x] **Interactive Filter & Operations Hub Bar**: Filterable directly inside Project Master under the Property & Tax workstream badge.

### 2.3 In-Flight Sprint Tasks
- [ ] **Interactive GeoJSON Map Canvas**: Integrating Leaflet.js with parcel polygon rendering directly into the Project Master view.
- [ ] **Digital Deed Certificate Generator**: PDF generation utility producing printable municipal land certificates with verification hashes.

### 2.4 Remaining Backlog & Roadmap
1. **Public Citizen Self-Service Portal**: Mobile-responsive web portal where property owners can look up their parcel, review their tax assessment, and make payments online.
2. **Mobile Field Assessor App**: Offline-capable tablet app for municipal building inspectors to photograph property improvements, record GPS coordinates on-site, and upload data when back in cell coverage.

---

## 3. How Will It Be Published & Deployed?

### 3.1 Publishing Architecture
The Property Registration & Tax System is architected for **Sovereign Cloud & Municipal Intranet Deployment**:

```
+-------------------------------------------------------------------------+
|                       PUBLIC CITIZEN INTERNET                           |
|       Citizen Tax Portal: https://property.scalex.io                    |
|       - Parcel Lookup  ·  Tax Statement Verification  ·  Online Pay     |
+-----------------------------------|-------------------------------------+
                                    | HTTPS / TLS 1.3
+-----------------------------------v-------------------------------------+
|                     MUNICIPAL REVENUE CLOUD INFRASTRUCTURE              |
|                     AWS GovCloud / Regional Sovereign Cluster           |
|                     - Express / Node.js Valuation API Microservice      |
|                     - PostgreSQL 16 + PostGIS Spatial Engine            |
|                     - Immutable Audit Ledger & Title Transfer Vault     |
+-----------------------------------|-------------------------------------+
                                    | High-Security VPN / SSO
+-----------------------------------v-------------------------------------+
|                      MUNICIPAL GOVERNMENT ACCESS                        |
|   1. Municipal Land Registrar Desktop Dashboard                         |
|   2. Tax Assessor Field Tablet Application                              |
|   3. ScaleX Project Master Executive Matrix (Dr. Alfred Latigo)         |
+-------------------------------------------------------------------------+
```

### 3.2 Deployment Strategy & Packaging
1. **Sovereign Government Cloud Deployment**:
   - Containerized using hardened Docker images adhering to CIS (Center for Internet Security) government compliance benchmarks.
   - Configured with PostgreSQL 16 database encryption at rest (AES-256) and automated point-in-time recovery (PITR) backups.

2. **White-Label Regional Portal Publishing**:
   - Engine supports municipal white-labeling: allowing city councils or provincial governments to re-skin the citizen portal with their municipal crest, local language, and municipal revenue ordinances.
   - Published under **`property.scalex.io`** and accessible inside **`Project Master`** under the dedicated Property & Tax prototype tab.

3. **Citizen & Mobile Access**:
   - Lightweight, mobile-first responsive web design ensuring rapid load times on 3G/4G cellular networks in emerging municipal regions.
