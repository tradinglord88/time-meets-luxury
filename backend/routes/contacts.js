const express = require('express');
const { getDb } = require('../config/database');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Public: sell/trade form with photo uploads (no auth)
router.post('/sell', upload.array('photos', 5), (req, res) => {
  const { first_name, last_name, email, phone, intent, brandModel, condition, accompaniments, notes } = req.body;
  if (!first_name || !last_name || !email || !brandModel) {
    return res.status(400).json({ error: 'Name, email, and brand/model are required' });
  }

  const photoUrls = (req.files || []).map(f => `/uploads/${f.filename}`);

  const message = [
    'Intent: ' + (intent || 'N/A'),
    'Brand/Model: ' + brandModel,
    'Condition: ' + (condition || 'N/A'),
    'Accompaniments: ' + (accompaniments || 'None'),
    'Notes: ' + (notes || 'N/A'),
    photoUrls.length ? 'Photos: ' + photoUrls.join(', ') : ''
  ].filter(Boolean).join('\n');

  const db = getDb();
  const result = db.prepare(`
    INSERT INTO contact_submissions (first_name, last_name, email, phone, interest, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(first_name, last_name, email, phone || null, 'sell', message);

  res.status(201).json({ message: 'Thank you! We will be in touch shortly.', id: result.lastInsertRowid });
});

// Public: submit contact form (no auth)
router.post('/', (req, res) => {
  const { first_name, last_name, email, phone, interest, message } = req.body;
  if (!first_name || !last_name || !email || !message) {
    return res.status(400).json({ error: 'First name, last name, email, and message are required' });
  }

  const db = getDb();
  const result = db.prepare(`
    INSERT INTO contact_submissions (first_name, last_name, email, phone, interest, message)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(first_name, last_name, email, phone || null, interest || null, message);

  res.status(201).json({ message: 'Thank you! We will be in touch shortly.', id: result.lastInsertRowid });
});

// CRM: list submissions (auth required)
router.get('/', authenticate, (req, res) => {
  const db = getDb();
  const { status } = req.query;
  let sql = 'SELECT * FROM contact_submissions';
  const params = [];
  if (status) { sql += ' WHERE status = ?'; params.push(status); }
  sql += ' ORDER BY created_at DESC';
  const submissions = db.prepare(sql).all(...params);
  res.json({ submissions });
});

// CRM: update submission status
router.put('/:id', authenticate, (req, res) => {
  const db = getDb();
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status is required' });
  db.prepare('UPDATE contact_submissions SET status = ? WHERE id = ?').run(status, req.params.id);
  const sub = db.prepare('SELECT * FROM contact_submissions WHERE id = ?').get(req.params.id);
  res.json(sub);
});

module.exports = router;
