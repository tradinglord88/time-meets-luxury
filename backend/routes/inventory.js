const express = require('express');
const { getDb } = require('../config/database');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();
router.use(authenticate);

// List watches with filters
router.get('/', (req, res) => {
  const db = getDb();
  const { search, brand, status, condition, min_price, max_price, sort, order, limit, offset } = req.query;
  let sql = 'SELECT * FROM watches WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (brand LIKE ? OR model LIKE ? OR reference_number LIKE ? OR serial_number LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }
  if (brand) { sql += ' AND brand = ?'; params.push(brand); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (condition) { sql += ' AND condition = ?'; params.push(condition); }
  if (min_price) { sql += ' AND selling_price >= ?'; params.push(parseFloat(min_price)); }
  if (max_price) { sql += ' AND selling_price <= ?'; params.push(parseFloat(max_price)); }

  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  const sortCol = ['brand','model','selling_price','status','created_at','year'].includes(sort) ? sort : 'created_at';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
  sql += ` ORDER BY ${sortCol} ${sortOrder}`;
  sql += ` LIMIT ? OFFSET ?`;
  params.push(parseInt(limit) || 50, parseInt(offset) || 0);

  const watches = db.prepare(sql).all(...params);

  // Get distinct brands for filter dropdown
  const brands = db.prepare("SELECT DISTINCT brand FROM watches ORDER BY brand").all().map(r => r.brand);

  res.json({ watches, total, brands });
});

// Get single watch
router.get('/:id', (req, res) => {
  const db = getDb();
  const watch = db.prepare('SELECT * FROM watches WHERE id = ?').get(req.params.id);
  if (!watch) return res.status(404).json({ error: 'Watch not found' });

  const transactions = db.prepare(`
    SELECT t.*, c.first_name, c.last_name FROM transactions t
    LEFT JOIN clients c ON t.client_id = c.id
    WHERE t.watch_id = ? ORDER BY t.created_at DESC
  `).all(req.params.id);

  res.json({ ...watch, transactions });
});

// Create watch
router.post('/', (req, res) => {
  const db = getDb();
  const f = req.body;
  if (!f.brand || !f.model || !f.selling_price) {
    return res.status(400).json({ error: 'Brand, model, and selling price are required' });
  }

  const result = db.prepare(`
    INSERT INTO watches (brand, model, reference_number, serial_number, year, condition, status, cost_price, selling_price, description, dial_color, case_material, case_size, movement, bracelet, box_papers, photo_url, consignor_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    f.brand, f.model, f.reference_number || null, f.serial_number || null,
    f.year || null, f.condition || 'Excellent', f.status || 'In Stock',
    f.cost_price || null, f.selling_price,
    f.description || null, f.dial_color || null, f.case_material || null,
    f.case_size || null, f.movement || null, f.bracelet || null,
    f.box_papers || 'None', f.photo_url || null, f.consignor_id || null
  );

  const watch = db.prepare('SELECT * FROM watches WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(watch);
});

// Upload photo
router.post('/:id/photo', upload.single('photo'), (req, res) => {
  const db = getDb();
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const photo_url = `/uploads/${req.file.filename}`;
  db.prepare("UPDATE watches SET photo_url = ?, updated_at = datetime('now') WHERE id = ?").run(photo_url, req.params.id);

  res.json({ photo_url });
});

// Update watch
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM watches WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Watch not found' });

  const fields = ['brand','model','reference_number','serial_number','year','condition','status','cost_price','selling_price','description','dial_color','case_material','case_size','movement','bracelet','box_papers','photo_url','consignor_id'];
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
  db.prepare(`UPDATE watches SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const watch = db.prepare('SELECT * FROM watches WHERE id = ?').get(req.params.id);
  res.json(watch);
});

// Delete watch
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM watches WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Watch not found' });
  db.prepare('DELETE FROM watches WHERE id = ?').run(req.params.id);
  res.json({ message: 'Watch deleted' });
});

module.exports = router;
