const express = require('express');
const { getDb } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// List appointments
router.get('/', (req, res) => {
  const db = getDb();
  const { date, month, year, type, status, client_id } = req.query;
  let sql = `SELECT a.*, c.first_name, c.last_name, u.full_name as staff_name
    FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id
    LEFT JOIN users u ON a.user_id = u.id
    WHERE 1=1`;
  const params = [];

  if (date) { sql += ' AND a.date = ?'; params.push(date); }
  if (month && year) {
    sql += " AND a.date LIKE ?";
    params.push(`${year}-${String(month).padStart(2, '0')}%`);
  }
  if (type) { sql += ' AND a.type = ?'; params.push(type); }
  if (status) { sql += ' AND a.status = ?'; params.push(status); }
  if (client_id) { sql += ' AND a.client_id = ?'; params.push(client_id); }

  sql += ' ORDER BY a.date ASC, a.time ASC';
  const appointments = db.prepare(sql).all(...params);
  res.json({ appointments });
});

// Calendar view - get dates with appointments for a month
router.get('/calendar', (req, res) => {
  const db = getDb();
  const { month, year } = req.query;
  if (!month || !year) return res.status(400).json({ error: 'Month and year are required' });

  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const dates = db.prepare(`
    SELECT date, COUNT(*) as count, GROUP_CONCAT(type) as types
    FROM appointments WHERE date LIKE ? AND status != 'Cancelled'
    GROUP BY date
  `).all(`${prefix}%`);

  res.json({ dates });
});

// Get single appointment
router.get('/:id', (req, res) => {
  const db = getDb();
  const apt = db.prepare(`
    SELECT a.*, c.first_name, c.last_name, c.phone, c.email as client_email, u.full_name as staff_name
    FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id
    LEFT JOIN users u ON a.user_id = u.id
    WHERE a.id = ?
  `).get(req.params.id);
  if (!apt) return res.status(404).json({ error: 'Appointment not found' });
  res.json(apt);
});

// Create appointment
router.post('/', (req, res) => {
  const db = getDb();
  const f = req.body;
  if (!f.title || !f.date || !f.time) return res.status(400).json({ error: 'Title, date, and time are required' });

  const result = db.prepare(`
    INSERT INTO appointments (client_id, user_id, title, type, date, time, duration, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    f.client_id || null, f.user_id || req.user.id,
    f.title, f.type || 'Consultation',
    f.date, f.time, f.duration || 60,
    f.status || 'Scheduled', f.notes || null
  );

  const apt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(apt);
});

// Update appointment
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Appointment not found' });

  const fields = ['client_id','user_id','title','type','date','time','duration','status','notes'];
  const updates = [];
  const params = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      updates.push(`${f} = ?`);
      params.push(req.body[f]);
    }
  }
  if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });

  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);
  db.prepare(`UPDATE appointments SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const apt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  res.json(apt);
});

// Delete appointment
router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ message: 'Appointment deleted' });
});

module.exports = router;
