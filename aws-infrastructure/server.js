const http = require('http');

const PORT = process.env.PORT || 8080;

// Seed data matching database schema
const seedUsers = [
  { id: 1, name: 'Amit Sharma', email: 'amit.sharma@legalai.com', role: 'Admin' },
  { id: 2, name: 'Sarah Jenkins', email: 'sarah.j@legalai.com', role: 'Legal Manager' },
  { id: 3, name: 'Rohit Verma', email: 'rohit.v@legalai.com', role: 'Employee' }
];

const seedContracts = [
  { id: 1, title: 'NDA with TechCorp LLC', content_text: 'This Non-Disclosure Agreement is entered into... Confidential information shall be protected for 5 years.', status: 'Approval', risk_score: 15, owner_id: 3, expires_at: '2031-06-21' },
  { id: 2, title: 'SaaS Terms of Service', content_text: 'The vendor will provide 99.9% uptime. Indemnity clauses limit liability to $10,000.', status: 'Review', risk_score: 65, owner_id: 3, expires_at: '2027-12-31' }
];

const seedClauses = [
  { id: 1, contract_id: 1, type: 'Confidentiality', text: 'Confidential information shall be protected for 5 years.', risk_level: 'Low' },
  { id: 2, contract_id: 2, type: 'Limitation of Liability', text: 'Indemnity clauses limit liability to $10,000.', risk_level: 'High' }
];

const seedAuditLogs = [
  { id: 1, user_id: 3, action: 'CONTRACT_CREATE', entity_type: 'contracts', entity_id: 1, ip_address: '10.0.1.45', timestamp: new Date().toISOString() },
  { id: 2, user_id: 3, action: 'CONTRACT_CREATE', entity_type: 'contracts', entity_id: 2, ip_address: '10.0.1.45', timestamp: new Date().toISOString() }
];

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Parse URL pathname simply
  const urlPath = req.url.split('?')[0];

  if (urlPath === '/health' || urlPath === '/health/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('healthy');
    return;
  }

  if (urlPath === '/api/users' || urlPath === '/api/users/' || urlPath === '/users' || urlPath === '/users/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(seedUsers));
    return;
  }

  if (urlPath === '/api/contracts' || urlPath === '/api/contracts/' || urlPath === '/contracts' || urlPath === '/contracts/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(seedContracts));
    return;
  }

  if (urlPath === '/api/clauses' || urlPath === '/api/clauses/' || urlPath === '/clauses' || urlPath === '/clauses/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(seedClauses));
    return;
  }

  if (urlPath === '/api/audit-logs' || urlPath === '/api/audit-logs/' || urlPath === '/audit-logs' || urlPath === '/audit-logs/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(seedAuditLogs));
    return;
  }

  // Fallback 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found', path: urlPath }));
});

server.listen(PORT, () => {
  console.log(`LegalAI backend server listening on port ${PORT}`);
});
