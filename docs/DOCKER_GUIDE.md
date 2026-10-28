# ScaleX.io Developer Guide: Docker & Containerization

*Prepared for: Sahil (Full-Stack & QA Lead) · Evaluated by: Omkar Tillu ("Omi") & Dr. Alfred Latigo*

---

## 1. What is Docker and Why We Use It at ScaleX Labs

In modern enterprise software engineering, **Docker** eliminates the classic problem: *"It worked on my machine, but it failed in production."*

A **Docker Container** packages your code, runtime (Node.js 20, Python, PostgreSQL), system libraries, and configuration into a lightweight, isolated sandbox. Whether running on:
- Your Apple Silicon Mac (development)
- Omkar's machine in Mumbai (peer testing)
- An industrial Raspberry Pi edge gateway at a quarry (Crusher Management)
- An AWS or DigitalOcean Kubernetes cluster (production)

The container executes **identically everywhere**.

---

## 2. Core Concepts: The 4 Docker Building Blocks

| Concept | What It Is | Real-World Analogy |
| :--- | :--- | :--- |
| **`Dockerfile`** | A recipe text file defining the base operating system, packages, and startup command. | The blueprint or architectural drawing. |
| **Image** | The compiled, read-only snapshot built from your Dockerfile. | The prefabricated modular building component. |
| **Container** | A live, running instance of an image. | The actual operational building in use. |
| **`docker-compose`** | A multi-container orchestrator that starts multiple services (e.g. App + PostgreSQL Database) with one command. | The general contractor coordinating all subcontractors. |

---

## 3. How to Install Docker Desktop on macOS (Apple Silicon M-Series)

Your Mac has an **Apple Silicon (arm64)** chip. Here are the 2 fastest ways to install Docker Desktop:

### Method A: Direct Official Download (Recommended & Easiest)
1. **Download the Official Installer**:
   👉 [Download Docker Desktop for Mac with Apple Silicon (arm64)](https://desktop.docker.com/mac/main/arm64/Docker.dmg)
2. Open the downloaded **`Docker.dmg`** file.
3. Drag the **Docker** whale icon into your **Applications** folder.
4. Launch **Docker** from Applications (or press `Cmd + Space`, type `Docker`, and press Enter).
5. Follow the one-time on-screen setup prompt (accept terms and choose recommended settings).

---

### Method B: Via Terminal (Homebrew)
Open your Mac **Terminal** and run:
```bash
brew install --cask docker
```
Then launch Docker from `/Applications/Docker.app`.

---

### Verify Installation
Once Docker Desktop is running, open your Terminal and verify:
```bash
docker --version
docker compose version
```
*Expected output: Docker version 27.x or newer.*

---

## 4. Hands-On: Running Project Master with Docker

We have already created the **`Dockerfile`**, **`.dockerignore`**, and **`docker-compose.yml`** for Project Master.

### Step 1: Start the Entire Stack (App + PostgreSQL 16)
In your terminal, run:
```bash
cd /Users/sahilkargutkar/Documents/project-master
docker compose up --build
```

**What happens automatically:**
1. Docker downloads the official `postgres:16-alpine` database image.
2. It initializes the database and automatically runs our `schema.sql` and `seed.sql` files.
3. It builds the Project Master Node.js 20 container.
4. It connects both services over an internal virtual bridge network.
5. Your application is live at **`http://localhost:3000`** connected to real PostgreSQL 16!

---

### Step 2: Running in the Background (Detached Mode)
To run containers in the background without tying up your terminal window:
```bash
docker compose up -d
```

### Step 3: View Running Containers
```bash
docker compose ps
```

### Step 4: View Live Logs
```bash
# View all logs
docker compose logs -f

# View only the application logs
docker compose logs -f app
```

### Step 5: Stop the Containers
```bash
docker compose down
```

---

## 5. Daily Docker Cheat Sheet

| Task | Command |
| :--- | :--- |
| **Build image** | `docker build -t scalex-app .` |
| **Run container** | `docker run -d -p 3000:3000 --name my-app scalex-app` |
| **List running containers** | `docker ps` |
| **List all containers (including stopped)** | `docker ps -a` |
| **Stop a container** | `docker stop scalex-project-master` |
| **Start a container** | `docker start scalex-project-master` |
| **Open a shell inside a container** | `docker exec -it scalex-project-master sh` |
| **View resource usage (CPU/RAM)** | `docker stats` |
| **Clean up unused images & cache** | `docker system prune -f` |

---

## 6. How Docker Powers Each ScaleX Prototype

| Prototype | Docker Deployment Strategy |
| :--- | :--- |
| **🪨 Crusher Management** | Lightweight ARM64 Docker container running on industrial Raspberry Pi / Advantech edge boxes at the quarry site to ingest RS485/Modbus sensor data. |
| **⛽ Bulk Fuel Management** | Edge container deployed inside the fuel depot automation cabinet to manage RFID nozzle readers and volume strapping calculations. |
| **🏛️ Property Registration & Tax** | Multi-container cloud deployment with PostGIS spatial database extensions and automated municipal backup volumes. |
| **📐 Archmaster CAD** | Containerized build environment compiling C++ vector parsers (libredwg) to WebAssembly with reproducible dependencies. |
| **⚡ ScaleX Core / Project Master** | Production Kubernetes pod running the Express/WebSocket multiplexer with automatic horizontal pod autoscaling. |
