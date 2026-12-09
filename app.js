const express = require('express');
const path = require('node:path');
const { Pool } = require('pg');
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const UPLOADS = path.join(__dirname, 'uploads');
// Vulnerability 1 fixed: use parameterized SQL query
app.get('/users', async (req, res) => {
  const name = req.query.name;
  const result = await pool.query('SELECT * FROM users WHERE name = $1', [name]);
  res.json(result.rows);
});
// Vulnerability 2: reflected XSS - user input written into HTML
app.get('/greet', (req, res) => {
  res.send(`<h1>Hello, ${String(req.query.name).trim()}!</h1>`);
});
// Vulnerability 3 fixed: validate resolved path stays inside uploads directory
app.get('/file', (req, res) => {
  const requestedName = req.query.name || '';
  const resolvedPath = path.resolve(UPLOADS, requestedName);
  const relativePath = path.relative(UPLOADS, resolvedPath);

  if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
    return res.status(403).json({ error: 'Access denied' });
  }

  res.sendFile(resolvedPath);
});
// Safe endpoint for comparison
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.listen(process.env.PORT || 3000);
