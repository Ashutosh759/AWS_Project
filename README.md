# LegalAI Contract Intelligence Cloud Platform

Welcome to the LegalAI Contract Intelligence Cloud project! This workspace contains both the **AWS cloud infrastructure/DevOps automation assets** and the **interactive client dashboard application**.

---

## 🚀 How to Run the Interactive Dashboard Locally

We have created an interactive dashboard visualizer so you can view metrics, test the NLP contract analysis, perform contract lifecycle transitions, trigger region failover tests, and compute AWS costs instantly.

1. Open your terminal and navigate to the project directory:
   ```bash
   cd /Users/ashutoshjha/Desktop/Project/web-dashboard
   ```
2. Start a local Python HTTP server:
   ```bash
   python3 -m http.server 8081
   ```
3. Open your web browser and navigate to:
   **[http://localhost:8081](http://localhost:8081)**

---

## 🛠️ Infrastructure & DevOps Files (`/aws-infrastructure`)

### 1. Database Schema
*   Location: `aws-infrastructure/database/schema.sql`
*   Contains tables for: `users`, `contracts`, `clauses`, `approvals`, and `audit_logs` matching the system specification.

### 2. Linux Administration Automation
*   `setup_linux.sh`: Run this with sudo on a clean Linux instance to configure user groups (`legalai-admins`, `legalai-operators`), set directory access permissions, and schedule crontabs.
*   `db_backup.sh`: Backs up database dumps, gzips them, and uploads them to the primary AWS S3 bucket.
*   `monitor.sh`: Runs CPU, RAM, and Disk space monitoring. Webhooks notify administrators if utilization exceeds 85%.

### 3. Application VM Deployment
*   `deploy.sh`: Installs server packages (Nginx, Docker, Git), clones the repository, deploys the Nginx reverse-proxy configuration (`default.conf`), and launches container components.
*   `default.conf`: Directs public port 80 requests to application endpoints and exposes `/health` for AWS Route 53 monitoring.

### 4. Container Orchestration
*   `Dockerfile` & `docker-compose.yml`: Launches isolated containers for Nginx, Database (MySQL 8.0), and Node.js App Server, mapping database persistence volumes safely.

---

## 🌐 Disaster Recovery Playbooks
- **`disaster_recovery_plan.md`**: Outlines steps to meet the **RPO (24 Hours)** and **RTO (2 Hours)** targets, Warm Standby architectures, and database restores.
- **`multi_region_failover.md`**: Configures Active-Passive Route 53 health-check failover parameters between the Mumbai primary region and Singapore standby region.
