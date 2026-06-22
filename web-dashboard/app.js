// LegalAI Contract Intelligence Cloud - Core JavaScript Application

document.addEventListener("DOMContentLoaded", () => {
    // ----------------------------------------------------
    // State Variables
    // ----------------------------------------------------
    let currentRole = "Admin";
    let activeRegion = "ap-south-1 (Mumbai)";
    let isPrimaryDown = false;
    let failoverTimer = null;
    
    // Default contracts matching database schema representation
    let contracts = [
        { id: 1, title: "NDA with TechCorp LLC", status: "Approval", riskScore: 15, owner: "Rohit Verma", expires: "2031-06-21" },
        { id: 2, title: "SaaS Terms of Service", status: "Review", riskScore: 65, owner: "Rohit Verma", expires: "2027-12-31" },
        { id: 3, title: "Vendor SLA - CloudHost", status: "Negotiation", riskScore: 35, owner: "Amit Sharma", expires: "2029-05-15" }
    ];

    // Sample Contract Templates
    const templates = {
        nda: `MUTUAL NON-DISCLOSURE AGREEMENT
This Mutual Non-Disclosure Agreement (the "Agreement") is entered into on this 21st day of June 2026.
1. Confidentiality: The Receiving Party shall maintain the confidentiality of all Confidential Information disclosed by the Disclosing Party and shall not disclose it to third parties for a period of five (5) years.
2. Governing Law: This Agreement shall be governed by, and construed in accordance with, the laws of the Republic of India, without regard to its conflict of laws principles.
3. Termination: Either party may terminate this Agreement by providing thirty (30) days prior written notice. Upon termination, confidentiality obligations shall survive.`,

        saas: `SOFTWARE-AS-A-SERVICE (SaaS) AGREEMENT
This SaaS Agreement is made effective as of the date of subscription.
1. Availability SLA: The service provider guarantees a monthly service uptime of 99.9%. If availability falls below this threshold, SLA credits will apply.
2. Indemnification: The Provider shall defend, indemnify, and hold harmless the Client from and against any claims, losses, or damages arising out of allegations that the Software infringes any third-party intellectual property rights.
3. Limitation of Liability: In no event shall either party's cumulative liability under this agreement exceed the total fees paid by the client in the twelve (12) months preceding the claim, up to a maximum cap of $10,000.
4. Governing Law: This Agreement is governed by the laws of the State of California, United States.`,

        employment: `EMPLOYMENT CONTRACT
This Employment Contract is executed between LegalAI Cloud and the Employee.
1. Scope of Work: The Employee is hired in the capacity of Software Engineer and shall perform all duties related to infrastructure automation, docker deployments, and cloud networking support.
2. Intellectual Property: Any software code, scripts, configurations, or inventions created by the Employee during the course of employment shall remain the sole and exclusive property of the Employer.`
    };

    // ----------------------------------------------------
    // Tab Navigation Logic
    // ----------------------------------------------------
    const navButtons = document.querySelectorAll(".nav-menu button");
    const tabPanels = document.querySelectorAll(".tab-panel");
    const pageTitle = document.getElementById("page-title");
    const pageDesc = document.getElementById("page-desc");

    const tabMetaData = {
        "tab-dashboard": { title: "Operational Dashboard", desc: "Real-time infrastructure performance, business metrics, and SLA status." },
        "tab-ai-analyzer": { title: "AI Contract Analyzer", desc: "Scan and review contract clauses, identify legal risks, and verify compliance." },
        "tab-clm-board": { title: "CLM Workflow Board", desc: "Track and execute contract lifecycle stages with structured approval chains." },
        "tab-failover": { title: "DR & Failover Route 53 Console", desc: "Simulate service failure, DNS routing transitions, and disaster recovery replication." },
        "tab-calculator": { title: "AWS TCO Cost Calculator", desc: "Estimate infrastructure pricing and compute recommendations based on sizing inputs." }
    };

    navButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetTab = btn.getAttribute("data-target");
            
            // Switch navigation active states
            navButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            // Switch visible panel
            tabPanels.forEach(p => p.classList.remove("active"));
            document.getElementById(targetTab).classList.add("active");
            
            // Update Page Headers
            if (tabMetaData[targetTab]) {
                pageTitle.textContent = tabMetaData[targetTab].title;
                pageDesc.textContent = tabMetaData[targetTab].desc;
            }
        });
    });

    // ----------------------------------------------------
    // Role-Based Access Control (RBAC) Switcher
    // ----------------------------------------------------
    const roleSelect = document.getElementById("role-select");
    
    const updateRBACPermissions = () => {
        currentRole = roleSelect.value;
        logAuditTrail("SYSTEM", `Switched active authorization profile to: ${currentRole}`, "users", null);
        
        // Refresh CLM board cards to enable/disable buttons based on permissions
        renderCLMBoard();
        
        // Disable failover trigger buttons if role is not Admin
        const btnFail = document.getElementById("btn-simulate-fail");
        const btnRestore = document.getElementById("btn-restore-region");
        
        if (currentRole !== "Admin") {
            btnFail.disabled = true;
            btnRestore.disabled = true;
            btnFail.title = "Requires Admin privileges";
            btnRestore.title = "Requires Admin privileges";
        } else {
            btnFail.disabled = isPrimaryDown;
            btnRestore.disabled = !isPrimaryDown;
            btnFail.title = "";
            btnRestore.title = "";
        }
    };
    roleSelect.addEventListener("change", updateRBACPermissions);

    // ----------------------------------------------------
    // Operational Metric Simulator (Fluctuates Live CPU/RAM/Logs)
    // ----------------------------------------------------
    const systemLogsBody = document.getElementById("system-logs-body");
    
    setInterval(() => {
        if (isPrimaryDown) return; // Freeze primary metrics if region has crashed
        
        // Fluctuate CPU between 30% and 65%
        const cpuVal = Math.floor(Math.random() * 35) + 30;
        document.getElementById("metric-cpu-val").textContent = `${cpuVal}%`;
        document.getElementById("metric-cpu-bar").style.width = `${cpuVal}%`;
        
        // Fluctuate RAM slightly
        const ramVal = Math.floor(Math.random() * 10) + 60;
        document.getElementById("metric-ram-val").textContent = `${ramVal}%`;
        document.getElementById("metric-ram-bar").style.width = `${ramVal}%`;
        
        // Add random normal system cron logs
        if (Math.random() > 0.7) {
            const time = new Date().toLocaleTimeString();
            const logType = Math.random() > 0.5 ? "[SYSTEM]" : "[NGINX]";
            const logMsg = logType === "[SYSTEM]" 
                ? "cron job 'db_backup.sh' verified S3 vault integrity. Zero discrepancies found." 
                : "API call handled successfully: parsed audit metadata record.";
            
            const newLog = document.createElement("div");
            newLog.textContent = `[${new Date().toISOString().slice(0,10)} ${time}] ${logType} ${logMsg}`;
            systemLogsBody.insertBefore(newLog, systemLogsBody.firstChild);
            
            // Limit log entries length
            if (systemLogsBody.children.length > 8) {
                systemLogsBody.removeChild(systemLogsBody.lastChild);
            }
        }
    }, 3000);

    // ----------------------------------------------------
    // AI NLP Rule Engine (Regex-based clause extraction & risk scoring)
    // ----------------------------------------------------
    const contractInput = document.getElementById("contract-input");
    const btnNda = document.getElementById("btn-tpl-nda");
    const btnSaas = document.getElementById("btn-tpl-saas");
    const btnEmployment = document.getElementById("btn-tpl-employment");
    const btnAnalyze = document.getElementById("btn-analyze-contract");
    
    const idleState = document.getElementById("analyzer-idle-state");
    const resultState = document.getElementById("analyzer-result-state");
    
    // Load Templates
    btnNda.addEventListener("click", () => contractInput.value = templates.nda);
    btnSaas.addEventListener("click", () => contractInput.value = templates.saas);
    btnEmployment.addEventListener("click", () => contractInput.value = templates.employment);

    btnAnalyze.addEventListener("click", () => {
        const text = contractInput.value.trim();
        if (!text) {
            alert("Please paste contract text or select a sample template first!");
            return;
        }

        logAuditTrail(currentRole, "Triggered AI contract clause analysis scan", "contracts", null);
        
        // Set NLP logic
        let riskScore = 0;
        let detectedType = "Unknown";
        let clauses = [];
        let missingClauses = [];
        
        // Match contract type
        if (text.toLowerCase().includes("non-disclosure") || text.toLowerCase().includes("nda")) {
            detectedType = "Mutual NDA";
            riskScore = 15;
        } else if (text.toLowerCase().includes("saas") || text.toLowerCase().includes("service uptime")) {
            detectedType = "SaaS Agreement";
            riskScore = 55;
        } else if (text.toLowerCase().includes("employment")) {
            detectedType = "Employment Agreement";
            riskScore = 30;
        }

        // Search clauses using Regex heuristics
        const rules = [
            {
                name: "Confidentiality",
                pattern: /(confidentiality|confidential information|keep confidential|nondisclosure)/gi,
                risk: "Low",
                desc: "Defines protective bounds for proprietary files."
            },
            {
                name: "Governing Law",
                pattern: /(governing law|laws of|jurisdiction|courts of)/gi,
                risk: "Low",
                desc: "Specifies what region's courts resolve conflicts."
            },
            {
                name: "Termination",
                pattern: /(terminate|termination|cancel agreement|written notice)/gi,
                risk: "Medium",
                desc: "Specifies terms for exit strategy and notification timelines."
            },
            {
                name: "Indemnification",
                pattern: /(indemnify|indemnification|hold harmless|defend client)/gi,
                risk: "High",
                desc: "Shifts legal third-party lawsuit costs to the provider."
            },
            {
                name: "Limitation of Liability",
                pattern: /(limitation of liability|total liability|exceed the total|maximum cap)/gi,
                risk: "High",
                desc: "Limits maximum financial liability exposures."
            }
        ];

        rules.forEach(rule => {
            const matches = text.match(rule.pattern);
            if (matches && matches.length > 0) {
                // Find matching sentence snippet
                const sentences = text.split(/[.\n]/);
                let snippet = `Extracted clause relating to ${rule.name}.`;
                for (let sentence of sentences) {
                    if (rule.pattern.test(sentence)) {
                        snippet = `"${sentence.trim()}."`;
                        break;
                    }
                }
                
                clauses.push({
                    name: rule.name,
                    text: snippet,
                    risk: rule.risk
                });
            } else {
                missingClauses.push(rule.name);
                // Increase risk index score for missing core clauses
                riskScore += 15;
            }
        });

        // Cap risk score max at 100
        riskScore = Math.min(riskScore, 100);

        // Display results
        idleState.style.display = "none";
        resultState.style.display = "flex";

        document.getElementById("ai-risk-score").textContent = riskScore;
        document.getElementById("ai-detected-type").textContent = detectedType;
        
        // Set styling class for score block based on score ranges
        const scoreBlock = document.querySelector(".score-box");
        scoreBlock.className = "score-box";
        if (riskScore < 30) {
            scoreBlock.style.backgroundColor = "rgba(16, 185, 129, 0.15)";
            scoreBlock.style.borderColor = "var(--accent-green)";
            document.getElementById("ai-risk-score").style.color = "var(--accent-green)";
        } else if (riskScore < 60) {
            scoreBlock.style.backgroundColor = "rgba(245, 158, 11, 0.15)";
            scoreBlock.style.borderColor = "var(--accent-yellow)";
            document.getElementById("ai-risk-score").style.color = "var(--accent-yellow)";
        } else {
            scoreBlock.style.backgroundColor = "rgba(239, 68, 68, 0.15)";
            scoreBlock.style.borderColor = "var(--accent-red)";
            document.getElementById("ai-risk-score").style.color = "var(--accent-red)";
        }

        // Handle Renewal alerts
        const renewalAlert = document.getElementById("ai-renewal-alert");
        if (text.toLowerCase().includes("years") || text.toLowerCase().includes("expires")) {
            renewalAlert.innerHTML = "⚠️ Term defined. Flagged for renewal tracking.";
            renewalAlert.style.color = "var(--accent-yellow)";
        } else {
            renewalAlert.innerHTML = "✅ Standard terms. No immediate alert.";
            renewalAlert.style.color = "var(--accent-green)";
        }

        // Render clauses list HTML
        const clausesList = document.getElementById("ai-clauses-list");
        clausesList.innerHTML = "";
        clauses.forEach(c => {
            const riskClass = c.risk.toLowerCase() + "-risk";
            clausesList.innerHTML += `
                <div class="clause-item ${riskClass}">
                    <span class="clause-type-tag" style="color: var(--accent-${c.risk === "Low" ? "green" : c.risk === "Medium" ? "yellow" : "red"})">${c.name} (Risk: ${c.risk})</span>
                    <p>${c.text}</p>
                </div>
            `;
        });

        // Render missing clause warnings
        const warningsBox = document.getElementById("ai-warnings-box");
        warningsBox.innerHTML = "";
        if (missingClauses.length > 0) {
            warningsBox.style.display = "flex";
            warningsBox.innerHTML += `<strong>⚠️ Missing Critical Clauses (Score Impacted):</strong>`;
            missingClauses.forEach(m => {
                warningsBox.innerHTML += `<div class="warning-item">❌ Missing ${m} Clause - Standard risk rules apply.</div>`;
            });
        } else {
            warningsBox.style.display = "none";
        }
    });

    // ----------------------------------------------------
    // CLM Kanban Board Logic
    // ----------------------------------------------------
    const columns = ["Draft", "Review", "Negotiation", "Approval", "Signed", "Archived"];
    const kanbanCardsMap = {
        "Draft": document.getElementById("cards-draft"),
        "Review": document.getElementById("cards-review"),
        "Negotiation": document.getElementById("cards-negotiation"),
        "Approval": document.getElementById("cards-approval"),
        "Signed": document.getElementById("cards-signed"),
        "Archived": document.getElementById("cards-archived")
    };

    const renderCLMBoard = () => {
        // Clear all columns
        columns.forEach(col => {
            kanbanCardsMap[col].innerHTML = "";
            document.getElementById(`badge-${col.toLowerCase()}`).textContent = "0";
        });

        // Populate cards
        contracts.forEach(contract => {
            const container = kanbanCardsMap[contract.status];
            if (!container) return;

            // Increment column counter
            const badge = document.getElementById(`badge-${contract.status.toLowerCase()}`);
            badge.textContent = parseInt(badge.textContent) + 1;

            const riskClass = contract.riskScore < 30 ? "low" : contract.riskScore < 60 ? "med" : "high";
            const riskText = contract.riskScore < 30 ? "Low" : contract.riskScore < 60 ? "Medium" : "High";

            const card = document.createElement("div");
            card.className = "contract-card";
            card.innerHTML = `
                <div class="card-title">${contract.title}</div>
                <div class="card-meta">
                    <span>Exp: ${contract.expires}</span>
                    <span class="card-risk-pill ${riskClass}">${riskText} Risk</span>
                </div>
            `;

            // Action rows based on role permissions
            const actionRow = document.createElement("div");
            actionRow.className = "card-actions-row";

            if (contract.status === "Draft") {
                const btn = document.createElement("button");
                btn.className = "card-btn";
                btn.textContent = "Send to Review";
                btn.addEventListener("click", () => transitionContract(contract.id, "Review"));
                actionRow.appendChild(btn);
            } else if (contract.status === "Review") {
                const btn = document.createElement("button");
                btn.className = "card-btn";
                btn.textContent = "Negotiate";
                btn.addEventListener("click", () => transitionContract(contract.id, "Negotiation"));
                actionRow.appendChild(btn);
            } else if (contract.status === "Negotiation") {
                const btn = document.createElement("button");
                btn.className = "card-btn";
                btn.textContent = "Seek Approval";
                btn.addEventListener("click", () => transitionContract(contract.id, "Approval"));
                actionRow.appendChild(btn);
            } else if (contract.status === "Approval") {
                const btnApprove = document.createElement("button");
                btnApprove.className = "card-btn";
                btnApprove.textContent = "Approve / Sign";
                
                // RBAC: Disable Approval button if role is Employee
                if (currentRole === "Employee") {
                    btnApprove.disabled = true;
                    btnApprove.title = "Approvals require Manager / Admin profiles";
                }
                
                btnApprove.addEventListener("click", () => transitionContract(contract.id, "Signed"));
                actionRow.appendChild(btnApprove);
            } else if (contract.status === "Signed") {
                const btn = document.createElement("button");
                btn.className = "card-btn";
                btn.textContent = "Archive File";
                
                // RBAC check
                if (currentRole === "Employee") {
                    btn.disabled = true;
                }
                
                btn.addEventListener("click", () => transitionContract(contract.id, "Archived"));
                actionRow.appendChild(btn);
            } else {
                const badgeArchived = document.createElement("span");
                badgeArchived.style.fontSize = "11px";
                badgeArchived.style.color = "var(--text-muted)";
                badgeArchived.textContent = "🗄️ Read Only Retention";
                actionRow.appendChild(badgeArchived);
            }

            card.appendChild(actionRow);
            container.appendChild(card);
        });

        // Update Operational Dashboard stats count
        document.getElementById("kpi-active-contracts").textContent = contracts.length;
        document.getElementById("kpi-pending-approvals").textContent = contracts.filter(c => c.status === "Approval").length;
        
        let avgRisk = Math.round(contracts.reduce((sum, c) => sum + c.riskScore, 0) / contracts.length) || 0;
        document.getElementById("kpi-avg-risk").textContent = `${avgRisk}%`;
    };

    const transitionContract = (id, newStatus) => {
        const contract = contracts.find(c => c.id === id);
        if (!contract) return;
        
        const oldStatus = contract.status;
        contract.status = newStatus;
        
        logAuditTrail(currentRole, `Contract '${contract.title}' shifted from [${oldStatus}] to [${newStatus}]`, "contracts", id);
        renderCLMBoard();
    };

    // Create New Contract handler
    const btnCreate = document.getElementById("btn-create-contract");
    const inputTitle = document.getElementById("new-contract-title");

    btnCreate.addEventListener("click", () => {
        const title = inputTitle.value.trim();
        if (!title) {
            alert("Please enter a contract title!");
            return;
        }

        const newId = contracts.length > 0 ? Math.max(...contracts.map(c => c.id)) + 1 : 1;
        const newObj = {
            id: newId,
            title: title,
            status: "Draft",
            riskScore: Math.floor(Math.random() * 50) + 10,
            owner: currentRole,
            expires: "2029-12-31"
        };

        contracts.push(newObj);
        inputTitle.value = "";
        
        logAuditTrail(currentRole, `Created new contract entry: '${title}'`, "contracts", newId);
        renderCLMBoard();
    });

    // ----------------------------------------------------
    // Database Audit Log Simulator (Inserts dynamic rows)
    // ----------------------------------------------------
    const auditLogBody = document.getElementById("audit-log-body");
    
    const logAuditTrail = (operator, action, resource, targetId) => {
        const timestamp = new Date().toISOString().slice(0, 19).replace("T", " ");
        const ip = "10.0.1." + (Math.floor(Math.random() * 200) + 10);
        
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><code>${timestamp}</code></td>
            <td><strong>${operator}</strong></td>
            <td>${action}</td>
            <td><span class="badge">${resource}</span></td>
            <td><code>${ip}</code></td>
        `;
        auditLogBody.insertBefore(row, auditLogBody.firstChild);
    };

    // Pre-populate audit trails
    logAuditTrail("SYSTEM", "Initialized MySQL database container session", "database", null);
    logAuditTrail("Employee", "Uploaded seed record: NDA with TechCorp LLC", "contracts", 1);
    logAuditTrail("Employee", "Uploaded seed record: SaaS Terms of Service", "contracts", 2);

    // ----------------------------------------------------
    // Disaster Recovery (DR) & Failover Simulator
    // ----------------------------------------------------
    const btnSimulateFail = document.getElementById("btn-simulate-fail");
    const btnRestoreRegion = document.getElementById("btn-restore-region");
    const nodePrimary = document.getElementById("node-primary");
    const nodeBackup = document.getElementById("node-backup");
    const dnsArrowToPrimary = document.getElementById("dns-arrow-to-primary");
    const dnsArrowToBackup = document.getElementById("dns-arrow-to-backup");
    const drLogsBody = document.getElementById("dr-logs-body");
    const activeRegionLabel = document.getElementById("current-active-region");
    const actualRtoVal = document.getElementById("dr-val-actual-rto");

    const logDrEvent = (type, message) => {
        const time = new Date().toLocaleTimeString();
        const div = document.createElement("div");
        div.textContent = `[${time}] [${type}] ${message}`;
        drLogsBody.insertBefore(div, drLogsBody.firstChild);
    };

    btnSimulateFail.addEventListener("click", () => {
        if (currentRole !== "Admin") {
            alert("Requires Admin privileges to trigger infrastructure failover!");
            return;
        }

        isPrimaryDown = true;
        btnSimulateFail.disabled = true;
        
        logAuditTrail("Admin", "INJECTED PRIMARY REGION (ap-south-1) SERVICE OUTAGE SIMULATION", "infrastructure", null);
        logDrEvent("ALERT", "Route 53 detected primary endpoint status: UNHEALTHY (3 failures).");
        logDrEvent("ROUTE53", "Initiating DNS routing configuration updates...");
        
        nodePrimary.className = "region-node standby";
        nodePrimary.querySelector(".status-dot").style.backgroundColor = "var(--accent-red)";
        nodePrimary.querySelector(".status-dot").style.boxShadow = "0 0 6px var(--accent-red)";
        nodePrimary.querySelector(".node-header span:last-child").textContent = "Primary Region: ap-south-1 (CRASHED / OFFLINE)";
        
        // Simulate DNS propagation timing
        let seconds = 0;
        actualRtoVal.textContent = "0s";
        actualRtoVal.style.color = "var(--accent-yellow)";
        
        failoverTimer = setInterval(() => {
            seconds += 1;
            actualRtoVal.textContent = `${seconds}s`;
            
            if (seconds === 3) {
                logDrEvent("DNS", "Route 53 shifted Active Traffic resolver weights to ap-southeast-1.");
                dnsArrowToPrimary.className = "dns-arrow standby";
                dnsArrowToPrimary.textContent = "⬇️ Offline";
                dnsArrowToBackup.className = "dns-arrow";
                dnsArrowToBackup.textContent = "➡️ Active Route (Redirected)";
            }
            
            if (seconds === 6) {
                logDrEvent("DATABASE", "Executing AWS CLI command: Promoting read-replica 'legalai-singapore-db' to primary master...");
            }
            
            if (seconds >= 8) {
                clearInterval(failoverTimer);
                logDrEvent("SYSTEM", "Disaster recovery failover completed. Standby Region AP-SOUTHEAST-1 is now ACTIVE.");
                
                nodeBackup.className = "region-node active";
                nodeBackup.querySelector(".status-dot").style.backgroundColor = "var(--accent-green)";
                nodeBackup.querySelector(".status-dot").style.boxShadow = "0 0 6px var(--accent-green)";
                
                activeRegionLabel.textContent = "ap-southeast-1 (Singapore) [FAILOVER ACTIVE]";
                activeRegionLabel.style.color = "var(--accent-red)";
                
                actualRtoVal.style.color = "var(--accent-green)";
                
                btnRestoreRegion.disabled = false;
                
                document.getElementById("kpi-sla").textContent = "99.88%"; // Small drop due to minor downtime
            }
        }, 1000);
    });

    btnRestoreRegion.addEventListener("click", () => {
        if (currentRole !== "Admin") return;
        
        isPrimaryDown = false;
        btnRestoreRegion.disabled = true;
        clearInterval(failoverTimer);
        
        logAuditTrail("Admin", "Restored primary region database services. Re-establishing routing weight profiles.", "infrastructure", null);
        logDrEvent("SYSTEM", "Restored ap-south-1 (Mumbai) back to online health status.");
        logDrEvent("ROUTE53", "Reverting DNS traffic weight mappings back to Primary endpoints...");
        
        // Reset Visuals
        nodePrimary.className = "region-node active";
        nodePrimary.querySelector(".status-dot").style.backgroundColor = "var(--accent-green)";
        nodePrimary.querySelector(".status-dot").style.boxShadow = "0 0 6px var(--accent-green)";
        nodePrimary.querySelector(".node-header span:last-child").textContent = "Primary Region: ap-south-1 (Mumbai)";
        
        nodeBackup.className = "region-node standby";
        nodeBackup.querySelector(".status-dot").style.backgroundColor = "var(--text-muted)";
        nodeBackup.querySelector(".status-dot").style.boxShadow = "none";
        
        dnsArrowToPrimary.className = "dns-arrow";
        dnsArrowToPrimary.textContent = "➡️ Active Route";
        dnsArrowToBackup.className = "dns-arrow standby";
        dnsArrowToBackup.textContent = "⬇️ Standby";
        
        activeRegionLabel.textContent = "ap-south-1 (Mumbai)";
        activeRegionLabel.style.color = "";
        
        btnSimulateFail.disabled = false;
        actualRtoVal.textContent = "0s";
        actualRtoVal.style.color = "";
    });

    // ----------------------------------------------------
    // AWS Sizing & Costing Strategy Calculator
    // ----------------------------------------------------
    const computeType = document.getElementById("calc-compute-type");
    const dbType = document.getElementById("calc-db-type");
    const natType = document.getElementById("calc-nat-type");
    const storageSlider = document.getElementById("calc-storage-slider");
    const storageValLabel = document.getElementById("calc-storage-val");
    const bandwidthSlider = document.getElementById("calc-bandwidth-slider");
    const bandwidthValLabel = document.getElementById("calc-bandwidth-val");
    const totalCostLabel = document.getElementById("calc-total-cost");

    // Bill Item labels
    const billCompute = document.getElementById("bill-item-compute");
    const billDb = document.getElementById("bill-item-db");
    const billStorage = document.getElementById("bill-item-storage");
    const billNetworking = document.getElementById("bill-item-networking");
    const billBandwidth = document.getElementById("bill-item-bandwidth");

    const calculateAWSCost = () => {
        const isMultiRegion = document.querySelector('input[name="calc-regions"]:checked').value === "2";
        const regionMultiplier = isMultiRegion ? 2 : 1;

        // Compute Costs (EC2 hourly mapping to monthly values)
        let computeCost = 0;
        if (computeType.value === "dev") {
            computeCost = 30.00;
        } else if (computeType.value === "prod") {
            computeCost = 82.00;
        }
        computeCost *= regionMultiplier;

        // Database Costs (RDS)
        let dbCost = 0;
        if (dbType.value === "single") {
            dbCost = 50.00;
        } else if (dbType.value === "multi") {
            dbCost = 150.00; // Includes cross-region replication if multi-region
        }

        // NAT Gateway Costs
        let natCost = 0;
        if (natType.value === "single") {
            natCost = 32.50;
        } else if (natType.value === "multi") {
            natCost = 65.00;
        }

        // Storage Calculation (Gigabytes * $0.08)
        const storageGB = parseInt(storageSlider.value);
        storageValLabel.textContent = `${storageGB} GB`;
        
        let storageCost = 0;
        // Apply Free Tier deductibles if Free compute & DB is chosen
        if (computeType.value === "free" && dbType.value === "free") {
            const billableStorage = Math.max(0, storageGB - 30); // 30GB EBS free tier limit
            storageCost = billableStorage * 0.08;
        } else {
            storageCost = storageGB * 0.08;
        }

        // Bandwidth Calculation (Gigabytes * $0.09)
        const bandwidthGB = parseInt(bandwidthSlider.value);
        bandwidthValLabel.textContent = `${bandwidthGB} GB`;
        
        const billableBandwidth = Math.max(0, bandwidthGB - 100); // 100GB out free tier transfer limits
        const bandwidthCost = billableBandwidth * 0.09;

        // Compute Totals
        const totalCost = computeCost + dbCost + natCost + storageCost + bandwidthCost;

        // Update DOM Labels
        billCompute.textContent = `$${computeCost.toFixed(2)}`;
        billDb.textContent = `$${dbCost.toFixed(2)}`;
        billStorage.textContent = `$${storageCost.toFixed(2)}`;
        billNetworking.textContent = `$${natCost.toFixed(2)}`;
        billBandwidth.textContent = `$${bandwidthCost.toFixed(2)}`;
        totalCostLabel.textContent = `$${totalCost.toFixed(2)}`;

        // Highlight optimizations suggestions dynamically
        const optimList = document.querySelector(".optimizations-list");
        optimList.innerHTML = "";

        if (totalCost === 0) {
            optimList.innerHTML = `
                <li>🎉 <strong>Complete Free Tier Environment:</strong> Your current settings qualify for 100% Free AWS usage for 12 months.</li>
            `;
        } else {
            if (natType.value !== "none") {
                optimList.innerHTML += `<li>💡 <strong>Remove NAT Gateways:</strong> Modify NAT Gateways to 'None' for Dev/Test workloads to instantly save $${natCost.toFixed(2)}/mo.</li>`;
            }
            if (isMultiRegion) {
                optimList.innerHTML += `<li>💡 <strong>Single Region for Dev:</strong> Switch to 'Single Region' during design phases to half compute costs (saves $${(computeCost/2).toFixed(2)}/mo).</li>`;
            }
            if (dbType.value === "multi") {
                optimList.innerHTML += `<li>💡 <strong>Single-AZ RDS for Test:</strong> Downgrade to Single-AZ RDS MySQL instances to save $100.00/mo.</li>`;
            }
            optimList.innerHTML += `<li>💡 <strong>Clean up local snapshots:</strong> Limit daily snapshots retention to reduce storage sizes (currently billing $${storageCost.toFixed(2)}/mo).</li>`;
        }
    };

    // Event listeners for sliders/inputs
    computeType.addEventListener("change", calculateAWSCost);
    dbType.addEventListener("change", calculateAWSCost);
    natType.addEventListener("change", calculateAWSCost);
    storageSlider.addEventListener("input", calculateAWSCost);
    bandwidthSlider.addEventListener("input", calculateAWSCost);
    document.querySelectorAll('input[name="calc-regions"]').forEach(radio => {
        radio.addEventListener("change", calculateAWSCost);
    });

    // ----------------------------------------------------
    // Startup Initializations
    // ----------------------------------------------------
    updateRBACPermissions();
    calculateAWSCost();
});
