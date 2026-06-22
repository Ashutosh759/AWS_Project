# Disaster Recovery (DR) Plan: LegalAI Contract Intelligence Cloud

This document establishes the Disaster Recovery (DR) procedures and protocols for the LegalAI Contract Intelligence Cloud, ensuring business continuity, compliance, and data integrity.

---

## 1. Disaster Recovery Objectives

The platform defines strict objectives to support contract lifecycle operations and legal audits:

*   **RPO (Recovery Point Objective):** **24 Hours**
    *   *Definition:* The maximum acceptable amount of data loss measured in time.
    *   *Implementation:* Automated daily database backup dumps to AWS S3, cross-region replication of backups, and daily EBS snapshots of application VMs.
*   **RTO (Recovery Time Objective):** **2 Hours**
    *   *Definition:* The maximum acceptable duration of downtime before the application service is restored.
    *   *Implementation:* Active-Passive Warm Standby architecture. Pre-configured DNS failover using AWS Route 53 pointing to a standby disaster recovery region.

---

## 2. Disaster Recovery Architecture

The system utilizes an **Active-Passive (Warm Standby)** multi-region strategy:

*   **Primary Region:** `ap-south-1` (Mumbai)
*   **Secondary (DR) Region:** `ap-southeast-1` (Singapore)

```
[Users / Clients]
       │
       ▼
┌─────────────────────────┐
│  AWS Route 53 (DNS)     │
│  (Health Check Routing)  │
└────┬───────────────┬────┘
     │ (Active)      │ (Failover / Passive)
     ▼               ▼
┌──────────────┐   ┌──────────────┐
│ Primary Region│   │ Standby Region│
│  ap-south-1  │   │ ap-southeast-1│
│              │   │              │
│  [EC2 Nginx] │   │  [EC2 Nginx] │
│      │       │   │      │       │
│  [EC2 App]   │   │  [EC2 App]   │
│      │       │   │      │       │
│  [RDS MySQL] │   │  [RDS MySQL] │
└──────┬───────┘   └──────────────┘
       │ (Cross-Region Backup Sync)
       └──────────────────►
```

---

## 3. Data Backup Strategy

Data is backed up across multiple layers to avoid a single point of failure:

### A. Database (RDS MySQL)
*   **Automated Backups:** Daily RDS backups retained for 35 days.
*   **Manual SQL Dumps:** Executed via `db_backup.sh` cron job, compressed, and transferred to S3.
*   **Cross-Region Sync:** S3 buckets are configured with **Cross-Region Replication (CRR)** to mirror backup scripts and SQL files from the primary to the standby region bucket.

### B. Compute Instances (EC2 Web/App VM)
*   **EBS Snapshots:** Automated AWS Backup policy creates daily snapshots of VM root volumes at 02:00 UTC.
*   **Code base:** Kept in centralized Git repositories. Server configuration is stored in Terraform templates.

---

## 4. Failover Procedure (Step-by-Step)

In the event of a primary region outage:

1.  **Detection:** AWS Route 53 active health checks detect the failure of the primary load balancer/EC2 endpoint.
2.  **DNS Transition (RTO ~ 5-10 mins):** DNS queries automatically resolve to the secondary region's load balancer IP.
3.  **Database Activation (RTO ~ 15 mins):**
    *   The standby database is promoted to primary (if using RDS replication).
    *   Or, the database is restored from the last S3 backup:
        ```bash
        # Log into standby database server
        # Fetch latest SQL backup from replicated S3 bucket
        aws s3 cp s3://legalai-backups-singapore/latest_backup.sql.gz .
        gunzip latest_backup.sql.gz
        mysql -u root -p legalai_db < latest_backup.sql
        ```
4.  **Service Verification:** Validate container health status using:
    ```bash
    docker-compose ps
    ```
5.  **Traffic Validation:** Verify system access via client portals.
