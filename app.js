const express = require('express');
const path = require('node:path');
const { Pool } = require('pg');
const app = express();
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const UPLOADS = path.join(__dirname, 'uploads');
// Vulnerability 1: SQL injection - user input concatenated into SQL
app.get('/users', async (req, res) => {
  const name = req.query.name;
  const result = await pool.query(`SELECT * FROM users WHERE name = '${name}'`);
  res.json(result.rows);
});
// Vulnerability 2: reflected XSS - user input written into HTML
app.get('/greet', (req, res) => {
  res.send(`<h1>Hello, ${req.query.name}!</h1>`);
});
// Vulnerability 3: path traversal - user input used as a file path
app.get('/file', (req, res) => {
  res.sendFile(path.join(UPLOADS, req.query.name));
});
app.get('/search', async (req, res) => {
  const q = req.query.q;
  const result = await pool.query("SELECT * FROM items WHERE title LIKE '%" + q + "%'");
  res.json(result.rows);
});

// Safe endpoint for comparison
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.listen(process.env.PORT || 3000);
