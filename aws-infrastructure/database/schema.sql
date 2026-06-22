-- LegalAI Contract Intelligence Cloud - Database Schema
-- Target: MySQL / MariaDB

CREATE DATABASE IF NOT EXISTS legalai_db;
USE legalai_db;

-- 1. Users table supporting role-based access control (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role ENUM('Admin', 'Legal Manager', 'Employee') NOT NULL DEFAULT 'Employee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Contracts table representing Contract Lifecycle Management (CLM) records
CREATE TABLE IF NOT EXISTS contracts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content_text LONGTEXT NOT NULL,
    status ENUM('Draft', 'Review', 'Negotiation', 'Approval', 'Signed', 'Archived') NOT NULL DEFAULT 'Draft',
    risk_score INT NOT NULL DEFAULT 0, -- Range: 0 (No Risk) to 100 (Critical Risk)
    owner_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Extracted Clauses table (for AI contract analysis results)
CREATE TABLE IF NOT EXISTS clauses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contract_id INT NOT NULL,
    type VARCHAR(100) NOT NULL, -- e.g., 'Indemnity', 'Liability Limit', 'Termination', 'Intellectual Property'
    text TEXT NOT NULL,
    risk_level ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Low',
    extracted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Approvals table supporting CLM approval chains and workflow execution
CREATE TABLE IF NOT EXISTS approvals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contract_id INT NOT NULL,
    approver_id INT NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    comments TEXT NULL,
    reviewed_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
    FOREIGN KEY (approver_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Audit Logs table for security compliance and tracking operations
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(255) NOT NULL, -- e.g., 'CONTRACT_UPLOAD', 'CONTRACT_APPROVE', 'ROLE_CHANGE', 'FAILOVER_TRIGGERED'
    entity_type VARCHAR(50) NOT NULL, -- e.g., 'contracts', 'users', 'approvals'
    entity_id INT NULL,
    ip_address VARCHAR(45) NOT NULL,
    user_agent VARCHAR(255) NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Seed Data for Testing and Demonstration
INSERT INTO users (name, email, role) VALUES 
('Amit Sharma', 'amit.sharma@legalai.com', 'Admin'),
('Sarah Jenkins', 'sarah.j@legalai.com', 'Legal Manager'),
('Rohit Verma', 'rohit.v@legalai.com', 'Employee');

INSERT INTO contracts (title, content_text, status, risk_score, owner_id, expires_at) VALUES 
('NDA with TechCorp LLC', 'This Non-Disclosure Agreement is entered into... Confidential information shall be protected for 5 years.', 'Approval', 15, 3, '2031-06-21 00:00:00'),
('SaaS Terms of Service', 'The vendor will provide 99.9% uptime. Indemnity clauses limit liability to $10,000.', 'Review', 65, 3, '2027-12-31 00:00:00');

INSERT INTO clauses (contract_id, type, text, risk_level) VALUES 
(1, 'Confidentiality', 'Confidential information shall be protected for 5 years.', 'Low'),
(2, 'Limitation of Liability', 'Indemnity clauses limit liability to $10,000.', 'High');

INSERT INTO approvals (contract_id, approver_id, status, comments) VALUES 
(1, 2, 'Pending', 'Waiting for risk scoring verification.');

INSERT INTO audit_logs (user_id, action, entity_type, entity_id, ip_address) VALUES 
(3, 'CONTRACT_CREATE', 'contracts', 1, '10.0.1.45'),
(3, 'CONTRACT_CREATE', 'contracts', 2, '10.0.1.45');
