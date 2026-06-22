# Multi-Region active-passive Failover Design

This document details the configuration requirements for the active-passive multi-region architecture deployed for LegalAI Contract Intelligence Cloud.

---

## 1. Regional Network Topology

*   **Primary Active Region:** `ap-south-1` (Mumbai)
    *   VPC CIDR: `10.0.0.0/16`
    *   Public Subnets: `10.0.1.0/24` (AZ-A), `10.0.2.0/24` (AZ-B)
    *   Private Subnets: `10.0.10.0/24` (AZ-A), `10.0.11.0/24` (AZ-B)
*   **Standby DR Region:** `ap-southeast-1` (Singapore)
    *   VPC CIDR: `172.16.0.0/16`
    *   Public Subnets: `172.16.1.0/24` (AZ-A), `172.16.2.0/24` (AZ-B)
    *   Private Subnets: `172.16.10.0/24` (AZ-A), `172.16.11.0/24` (AZ-B)

---

## 2. DNS Failover via Route 53

DNS failover routes public requests based on the health status of the primary stack.

### Route 53 Routing Configuration Policy

*   **Routing Policy:** Failover
*   **Domain Record Type:** `A Record` or `Alias` pointing to Load Balancers
*   **Failover Record Types:**
    *   **Primary:** `mumbai-lb.legalai-contracts.com` (Associated with primary health check)
    *   **Secondary:** `singapore-lb.legalai-contracts.com` (Used if Primary is unhealthy)

### Route 53 Health Check Specifications

*   **Health Check Protocol:** HTTPS (Port 443)
*   **Ping Path:** `/health` (Endpoint returning status code `200 OK` from application containers)
*   **Evaluation Period:**
    *   *Failure Threshold:* 3 consecutive failures
    *   *Request Interval:* 10 seconds (Fast interval)
    *   *Time to Failover:* ~30 seconds after outage begins

---

## 3. Data Replication

### A. AWS RDS Database Replication (MySQL)
*   Deploy an RDS MySQL Multi-AZ primary database instance in `ap-south-1`.
*   Establish a **Cross-Region Read Replica** in `ap-southeast-1`.
*   During failover, the Disaster Recovery manager runs an AWS CLI command or Terraform update to promote the read replica to standalone primary instance:
    ```bash
    aws rds promote-read-replica \
      --db-instance-identifier legalai-singapore-db \
      --region ap-southeast-1
    ```

### B. AWS S3 Cross-Region Replication (CRR)
*   Primary S3 Bucket: `legalai-contract-vault-mumbai`
*   Secondary S3 Bucket: `legalai-contract-vault-singapore`
*   **Configuration:** Enable bucket versioning on both buckets. Set up an IAM role granting replication permissions, and create a rule to automatically replicate all object uploads (contracts, raw text files) to the secondary region.
