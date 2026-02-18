const express = require('express');
const { getDb } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// List clients with search/filter
router.get('/', (req, res) => {
  const db = getDb();
  const { search, vip_tier, sort, order, limit, offset } = req.query;
  let sql = 'SELECT * FROM clients WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR phone LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }
  if (vip_tier) {
    sql += ' AND vip_tier = ?';
    params.push(vip_tier);
  }

  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  const sortCol = ['first_name','last_name','total_spent','vip_tier','created_at'].includes(sort) ? sort : 'created_at';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
  sql += ` ORDER BY ${sortCol} ${sortOrder}`;
  sql += ` LIMIT ? OFFSET ?`;
  params.push(parseInt(limit) || 50, parseInt(offset) || 0);

  const clients = db.prepare(sql).all(...params);
  res.json({ clients, total });
});

// Get single client with notes, transactions, appointments
router.get('/:id', (req, res) => {
  const db = getDb();
  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  if (!client) return res.status(404).json({ error: 'Client not found' });

  const notes = db.prepare(`
    SELECT cn.*, u.full_name as user_name FROM client_notes cn
    LEFT JOIN users u ON cn.user_id = u.id
    WHERE cn.client_id = ? ORDER BY cn.created_at DESC
  `).all(req.params.id);

  const transactions = db.prepare(`
    SELECT t.*, w.brand, w.model FROM transactions t
    LEFT JOIN watches w ON t.watch_id = w.id
    WHERE t.client_id = ? ORDER BY t.created_at DESC
  `).all(req.params.id);

  const appointments = db.prepare(
    'SELECT * FROM appointments WHERE client_id = ? ORDER BY date DESC, time DESC'
  ).all(req.params.id);

  res.json({ ...client, notes, transactions, appointments });
});

// Create client
router.post('/', (req, res) => {
  const db = getDb();
  const { first_name, last_name, email, phone, address, city, province, postal_code, vip_tier, preferred_brands, notes, source } = req.body;
  if (!first_name || !last_name) return res.status(400).json({ error: 'First and last name are required' });

  const result = db.prepare(`
    INSERT INTO clients (first_name, last_name, email, phone, address, city, province, postal_code, vip_tier, preferred_brands, notes, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(first_name, last_name, email || null, phone || null, address || null, city || null, province || null, postal_code || null, vip_tier || 'Standard', preferred_brands || null, notes || null, source || 'Walk-in');

  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(client);
});

// Update client
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Client not found' });

  const fields = ['first_name','last_name','email','phone','address','city','province','postal_code','vip_tier','preferred_brands','notes','source'];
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
  db.prepare(`UPDATE clients SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const client = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  res.json(client);
});

// Delete client
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Client not found' });
  db.prepare('DELETE FROM clients WHERE id = ?').run(req.params.id);
  res.json({ message: 'Client deleted' });
});

// Add note to client
router.post('/:id/notes', (req, res) => {
  const db = getDb();
  const { type, content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content is required' });

  const result = db.prepare(`
    INSERT INTO client_notes (client_id, user_id, type, content)
    VALUES (?, ?, ?, ?)
  `).run(req.params.id, req.user.id, type || 'note', content);

  const note = db.prepare(`
    SELECT cn.*, u.full_name as user_name FROM client_notes cn
    LEFT JOIN users u ON cn.user_id = u.id WHERE cn.id = ?
  `).get(result.lastInsertRowid);
  res.status(201).json(note);
});

module.exports = router;
