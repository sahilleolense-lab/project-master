# Archmaster Cloud CAD Blueprint & Revision Engine
**ScaleX Labs Prototype Workstream: `archmaster` (LOI §4.4)**  
*Full-Stack & Vector Rendering Lead: Sahil · Cloud Vault & CAD Parser Architect: Omkar Tillu ("Omi") · Executive Sponsor: Dr. Alfred Latigo*

---

## 1. What Does This Project Do?

### 1.1 Executive Overview
The **Archmaster Cloud CAD Platform** is a web-native architectural blueprint repository, vector drawing diff engine, and collaborative engineering review platform. Architecture firms, structural engineering consultants, MEP (mechanical, electrical, plumbing) contractors, and municipal building permitting departments face severe workflow friction when managing drawing revisions. Large capital projects routinely generate hundreds of multi-sheet DWG/DXF revisions; manual visual comparison between Revision C and Revision D often fails to notice a shifted load-bearing column or resized ventilation duct, leading to costly on-site construction demolition and delay claims.

Archmaster solves this by executing client-side vector rendering of complex architectural drawings, computing automated visual layer diffs that highlight structural additions in green, deletions in red, and modifications in amber, and providing a unified cloud vault where architects, engineers, and Dr. Latigo can review, annotate, and approve drawings with complete version control.

### 1.2 Core Technical Capabilities
1. **Cloud Blueprint Vault & Version Control**:
   - Secure cloud storage repository supporting AutoCAD DWG, ASCII/binary DXF, and vector SVG blueprint sheets.
   - Version trees tracking changes across Schematic Design, Design Development, Permitting, and As-Built construction stages.
   - Immutable version fingerprinting ensuring that all project stakeholders are referencing the latest approved drawing set.

2. **Visual Vector Layer Diffing Engine**:
   - Mathematically overlays two drawing revisions (e.g. `ARCH-REV-02` vs `ARCH-REV-03`) at high spatial precision.
   - Vector Entity Diffing Algorithm:
     - Added geometry (new partition walls, additional electrical conduit) rendered in **Electric Emerald (`#10b981`)**.
     - Removed geometry (demolished masonry, rerouted plumbing lines) rendered in **Crimson Red (`#ef4444`)**.
     - Unchanged baseline structural geometry rendered in muted slate gray (`#64748b`).
   - Layer isolation filter: Allows engineers to isolate only the structural layer, MEP layer, or architectural partition layer during diff inspection.

3. **High-Performance Client-Side Vector Viewport**:
   - WebAssembly (Wasm) and HTML5 Canvas2D / WebGL rendering engine capable of rendering 150,000+ vector polylines, arcs, and text entities at 60 frames per second.
   - Smooth pan, high-magnification zoom, and calibrated millimeter/inch dimensional measurement calipers directly in the web browser without requiring expensive AutoCAD desktop workstation licenses.

4. **Collaborative Pinpoint Annotations & RFI Spawning**:
   - Site engineers and project managers can click any coordinate on a blueprint to drop an annotation pin, attach photo evidence from the job site, and spawn a Request for Information (RFI) or ticket directly linked into Project Master.

---

## 2. Current Progress & Milestones

### 2.1 Project Status: Phase 2 Operational Prototype (Sprint 3)
- **Overall Completion**: **65%** of CAD Parsing & Diffing Engine.
- **Sprint Lead**: Sahil (Vector Viewport & Layer Diffing) & Omkar Tillu (CAD Parser & Storage Vault).

### 2.2 Completed Milestones
- [x] **DXF Entity Parser Pipeline**: Node.js / Wasm parsing engine that decodes DXF `LINE`, `LWPOLYLINE`, `CIRCLE`, `ARC`, and `TEXT` entities into normalized JSON vector arrays.
- [x] **Blueprint Vault Database Models**: Structured metadata schema tracking drawing sheets, project IDs, scale factors, revision numbers, and author timestamps (`server/db/schema.sql`).
- [x] **Project Master Kanban Tickets**:
  - `ARCH-401`: Multi-Layer CAD Drawing Diff Engine & Vector Overlay (Assigned to Sahil · Testing / QA · 16h estimated).
  - `ARCH-402`: Cloud Blueprint Vault & Version Tracking Microservice (Assigned to Omkar Tillu · In Progress · 14h estimated).
- [x] **Operations Hub Integration**: Filterable under the Archmaster prototype badge in Project Master with instant access to active CAD engineering tasks.

### 2.3 In-Flight Sprint Tasks
- [ ] **Interactive WebGL Canvas Viewport**: Upgrading 2D canvas rendering to WebGL batch rendering to support massive 50MB+ civil infrastructure blueprints without frame drops.
- [ ] **Automated Dimension Measurement Tool**: On-screen digital caliper calculating exact real-world distances based on drawing scale ratios (e.g. 1:50, 1:100).

### 2.4 Remaining Backlog & Roadmap
1. **Building Information Modeling (BIM) IFC Support**: Expanding from 2D vector CAD to 3D IFC model slicing and cross-sectional wireframe visualization.
2. **Municipal Permitting Portal Bridge**: Automated export of watermarked, digitally signed PDF drawing sets for submission to city building departments.

---

## 3. How Will It Be Published & Deployed?

### 3.1 Publishing Architecture
Archmaster is designed as a **High-Performance Web & Desktop Hybrid Application**:

```
+-------------------------------------------------------------------------+
|                               USER CLIENT                               |
|   Web Application: https://archmaster.scalex.io                         |
|   (or Cross-Platform Desktop Electron Client)                           |
|                                                                         |
|   +-----------------------------------------------------------------+   |
|   |                  CLIENT-SIDE VECTOR ENGINE (Wasm)               |   |
|   |  - WebAssembly DWG/DXF Entity Decoder                           |   |
|   |  - WebGL 60fps Vector Canvas with Layer Toggle                  |   |
|   |  - Visual Difference Highlighting (Additions/Deletions)         |   |
|   +-----------------------------------------------------------------+   |
+-----------------------------------|-------------------------------------+
                                    | HTTPS / WebSocket (ws://)
+-----------------------------------v-------------------------------------+
|                           SCALEX CLOUD VAULT                            |
|             AWS S3 / Cloudflare R2 + Express / Node.js Engine           |
|             - Blueprint Object Storage (Encrypted at Rest)              |
|             - Drawing Revision Metadata in PostgreSQL 16                |
|             - Project Master Integrated Kanban & Issue Tracker          |
+-------------------------------------------------------------------------+
```

### 3.2 Deployment Strategy & Packaging
1. **Web-Native Zero-Install Publishing**:
   - Hosted at **`archmaster.scalex.io`** and directly launchable from **`Project Master`**.
   - Leverages WebAssembly to execute heavy vector parsing on the client machine, eliminating the need for expensive cloud GPU render servers and providing instantaneous drawing navigation.

2. **Cross-Platform Desktop Client (Electron)**:
   - Packaged for macOS (Apple Silicon M-series & Intel) and Windows 11 using Electron and GitHub Actions automated build runners.
   - Includes local filesystem caching for architects working on construction job trailers without internet connectivity.

3. **Secure Multi-Tenant Cloud Vault**:
   - Blueprint files encrypted with client-side AES-GCM-256 before storage on Cloudflare R2 / AWS S3, guaranteeing that proprietary architectural intellectual property remains confidential.
