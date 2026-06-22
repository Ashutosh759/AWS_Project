# LegalAI Contract Intelligence Cloud Platform: Architectural Design & Implementation Report

---

## 1. Executive Summary
The **LegalAI Contract Intelligence Cloud** is an enterprise-scale cloud platform designed for modern, high-availability Legal AI and Contract Lifecycle Management (CLM) operations. 

This platform addresses the operational limitations of disconnected databases, manual legal processes, and isolated reporting setups. By incorporating containerized microservices, high-availability active-passive disaster recovery (DR) paths, automated Linux system configurations, database backups, and interactive total cost dashboards, it guarantees secure, performant, and resilient operations.

---

## 2. Problem Statement Analysis

### A. The Challenge
As LegalAI expands across multiple regions, its legacy infrastructure suffers from:
- **Disconnected Systems:** Manual document uploads, isolated spreadsheets, and separate folders leading to compliance and audit risks.
- **No Disaster Recovery Plan:** Lack of automated failover strategies, risking prolonged downtime (RTO) and substantial data loss (RPO).
- **Inadequate Administrative Governance:** No standardized user roles, file permissions, or automated health monitoring.
- **Cost Transparency Issues:** Difficulty estimating infrastructure costs across different tiers, storage sizes, and bandwidth configurations.

### B. Core System Requirements
- **High Availability & Scalability:** Multi-region deployment, load balancing, and network traffic isolation.
- **Disaster Recovery Targets:** RPO (Recovery Point Objective) ≤ 24 Hours; RTO (Recovery Time Objective) ≤ 2 Hours.
- **Role-Based Access Control (RBAC):** Restrict system operations for Employees, Legal Managers, and Administrators.
- **Automated Infrastructure Tasks:** Scheduled database backups, resource thresholds monitoring, and reverse proxy deployments.

---

## 3. Proposed Solution Architecture

We implemented a **Multi-Region Active-Passive (Warm Standby)** architecture with isolated network namespaces:

```mermaid
graph TD
    classDef primary fill:#10b981,stroke:#047857,color:#fff,stroke-width:2px;
    classDef standby fill:#f59e0b,stroke:#b45309,color:#fff,stroke-width:2px;
    classDef shared fill:#3b82f6,stroke:#1d4ed8,color:#fff,stroke-width:2px;
    classDef client fill:#6b7280,stroke:#374151,color:#fff,stroke-width:2px;

    Client["Users / Client Browser"]:::client --> R53["AWS Route 53 DNS Failover"]:::shared

    subgraph MumbaiVPC ["Mumbai VPC: 10.0.0.0/16 (Primary Active)"]
        direction TB
        subgraph MumbaiPublic ["Public Subnets: 10.0.1.0/24"]
            ALB1["Nginx Proxy / ALB (Public Port 80)"]:::primary
        end
        subgraph MumbaiPrivate ["Private Subnets: 10.0.10.0/24"]
            App1["App Server (Docker: legalai_app)"]:::primary
            DB1[("MySQL DB (Docker: legalai_mysql)")]:::primary
        end
        ALB1 --> App1
        App1 --> DB1
    end

    subgraph SingaporeVPC ["Singapore VPC: 172.16.0.0/16 (Standby DR)"]
        direction TB
        subgraph SingaporePublic ["Public Subnets: 172.16.1.0/24"]
            ALB2["Nginx Standby / ALB (Public Port 80)"]:::standby
        end
        subgraph SingaporePrivate ["Private Subnets: 172.16.10.0/24"]
            App2["Standby App (Docker: legalai_app)"]:::standby
            DB2[("MySQL Replica (Docker: legalai_mysql)")]:::standby
        end
        ALB2 --> App2
        App2 --> DB2
    end

    R53 -- "Active DNS Route" --> ALB1
    R53 -. "Standby DNS Route" .-> ALB2

    %% Data Sync
    DB1 -- "Cross-Region Replica Sync" --> DB2

    %% Styling
    style MumbaiVPC fill:#0f172a,stroke:#10b981,stroke-width:2px
    style SingaporeVPC fill:#0f172a,stroke:#f59e0b,stroke-width:2px
    style MumbaiPublic fill:#1e293b,stroke:#047857,stroke-dasharray: 5 5
    style MumbaiPrivate fill:#1e293b,stroke:#047857,stroke-dasharray: 5 5
    style SingaporePublic fill:#1e293b,stroke:#b45309,stroke-dasharray: 5 5
    style SingaporePrivate fill:#1e293b,stroke:#b45309,stroke-dasharray: 5 5
```

### A. Subnet & Network Partitioning (VPC)
- **Public Subnet:** Hosts public Nginx edge web proxies. Binds port 80 to accept public client visualizer traffic.
- **Private Subnet:** Houses the Node.js backend server (`app` running on port 8080) and the database instance (`db` running on port 3306). These containers are isolated and only accept requests routed via Nginx.

### B. High-Availability Database Sync
- Primary MySQL database in ap-south-1 (Mumbai) replicates transaction logs asynchronously to the cross-region read replica in ap-southeast-1 (Singapore).
- Versioned S3 bucket sync (Cross-Region Replication) backs up and secures SQL dump files.

---

## 4. Codebase Structure & Components

The workspace is organized into two primary segments:

```text
Project/
 ├─ aws-infrastructure/          # Cloud Infrastructure, DevOps & Backend Server
 │   ├─ database/                # SQL Schema & Seed scripts
 │   │   └─ schema.sql
 │   ├─ docker/                  # Container Orchestration
 │   │   ├─ Dockerfile
 │   │   └─ docker-compose.yml
 │   ├─ nginx/                   # Reverse Proxy Configuration
 │   │   └─ default.conf
 │   ├─ scripts/                 # System Automation shell scripts
 │   │   ├─ setup_linux.sh       # User groups & folder permissions setup
 │   │   ├─ deploy.sh            # Packages provisioning & app container building
 │   │   ├─ monitor.sh           # System metric monitoring daemon
 │   │   └─ db_backup.sh         # Compressed database snapshot backups
 │   ├─ package.json             # Backend server configuration metadata
 │   └─ server.js                # Node.js native API backend server
 │
 └─ web-dashboard/               # Static front-end Client Console visualizer
     ├─ index.html               # Main visual dashboard layout
     ├─ index.css                # Premium custom styling variables
     └─ app.js                   # Interactive client-side simulations and logic
```

---

## 5. Operations & Setup Commands Reference

### Step 1: Linux User and Directory Initialization
Execute `setup_linux.sh` on a new Linux server using `sudo`. This configures the folder directories, administrative permissions, user groups, and registers core crontab tasks.
```bash
sudo bash aws-infrastructure/scripts/setup_linux.sh
```
*Creates: Groups (`legalai-admins`, `legalai-operators`), Users (`legalai-admin`, `legalai-operator`), Directories (`/var/www/legalai`, `/var/log/legalai`, `/var/backups/legalai`), and Cron schedules.*

### Step 2: Full Platform Deployment (Containers + Nginx)
Execute `deploy.sh` to update packages, configure the Nginx host block, build the Docker backend service image, and launch the multi-container orchestration.
```bash
sudo bash aws-infrastructure/scripts/deploy.sh
```

### Step 3: Local Containers Lifecycle Management
If you prefer running services directly via Docker Compose on your macOS machine or host VM terminal:
- **Build and Start all services in the background:**
  ```bash
  cd aws-infrastructure/docker
  docker-compose up -d --build
  ```
- **Check health status of running containers:**
  ```bash
  docker ps
  ```
- **Stop and remove all containers, volumes, and networks:**
  ```bash
  docker-compose down
  ```

### Step 4: System Integration Verification
Run curl requests to ensure the Nginx reverse-proxy is routing client queries to the Node.js app server:
- **Verify Backend Health Endpoint:**
  ```bash
  curl -i http://localhost/health
  ```
  *Expected Output: HTTP/1.1 200 OK | `healthy`*

- **Verify Database API Data Flow:**
  ```bash
  curl -i http://localhost/api/contracts
  ```
  *Expected Output: HTTP/1.1 200 OK | JSON seed contracts list.*

### Step 5: Triggering Cross-Region RDS Failover
In the event of a primary region crash, execute the Route 53 failover command to promote the standby read-replica database in Singapore to primary status:
```bash
aws rds promote-read-replica \
  --db-instance-identifier legalai-singapore-db \
  --region ap-southeast-1
```
