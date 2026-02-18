const express = require('express');
const { getDb } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// List transactions
router.get('/', (req, res) => {
  const db = getDb();
  const { type, status, client_id, search, sort, order, limit, offset } = req.query;
  let sql = `SELECT t.*, c.first_name, c.last_name, w.brand, w.model
    FROM transactions t
    LEFT JOIN clients c ON t.client_id = c.id
    LEFT JOIN watches w ON t.watch_id = w.id
    WHERE 1=1`;
  const params = [];

  if (type) { sql += ' AND t.type = ?'; params.push(type); }
  if (status) { sql += ' AND t.status = ?'; params.push(status); }
  if (client_id) { sql += ' AND t.client_id = ?'; params.push(client_id); }
  if (search) {
    sql += ' AND (c.first_name LIKE ? OR c.last_name LIKE ? OR w.brand LIKE ? OR w.model LIKE ?)';
    const s = `%${search}%`;
    params.push(s, s, s, s);
  }

  const countSql = sql.replace(/SELECT t\.\*[\s\S]*?FROM transactions/, 'SELECT COUNT(*) as total FROM transactions');
  const total = db.prepare(countSql).get(...params).total;

  const sortCol = ['created_at','amount','type','status'].includes(sort) ? `t.${sort}` : 't.created_at';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
  sql += ` ORDER BY ${sortCol} ${sortOrder} LIMIT ? OFFSET ?`;
  params.push(parseInt(limit) || 50, parseInt(offset) || 0);

  const transactions = db.prepare(sql).all(...params);

  // Summary stats
  const summary = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type='Sale' AND status='Completed' THEN amount ELSE 0 END), 0) as total_sales,
      COALESCE(SUM(CASE WHEN type='Purchase' AND status='Completed' THEN amount ELSE 0 END), 0) as total_purchases,
      COALESCE(SUM(CASE WHEN status='Completed' THEN profit ELSE 0 END), 0) as total_profit,
      COUNT(CASE WHEN status='Pending' THEN 1 END) as pending_count
    FROM transactions
  `).get();

  res.json({ transactions, total, summary });
});

// Get single transaction with audit log
router.get('/:id', (req, res) => {
  const db = getDb();
  const txn = db.prepare(`
    SELECT t.*, c.first_name, c.last_name, c.email as client_email,
           w.brand, w.model, w.reference_number, u.full_name as created_by_name
    FROM transactions t
    LEFT JOIN clients c ON t.client_id = c.id
    LEFT JOIN watches w ON t.watch_id = w.id
    LEFT JOIN users u ON t.created_by = u.id
    WHERE t.id = ?
  `).get(req.params.id);
  if (!txn) return res.status(404).json({ error: 'Transaction not found' });

  const audit_log = db.prepare(`
    SELECT tl.*, u.full_name as user_name FROM transaction_log tl
    LEFT JOIN users u ON tl.user_id = u.id
    WHERE tl.transaction_id = ? ORDER BY tl.created_at DESC
  `).all(req.params.id);

  res.json({ ...txn, audit_log });
});

// Create transaction
router.post('/', (req, res) => {
  const db = getDb();
  const f = req.body;
  if (!f.type || !f.amount) return res.status(400).json({ error: 'Type and amount are required' });

  const profit = f.type === 'Sale' ? (parseFloat(f.amount) - parseFloat(f.cost || 0)) : (f.profit || 0);

  const result = db.prepare(`
    INSERT INTO transactions (type, status, client_id, watch_id, amount, cost, profit, payment_method, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    f.type, f.status || 'Pending', f.client_id || null, f.watch_id || null,
    f.amount, f.cost || 0, profit,
    f.payment_method || null, f.notes || null, req.user.id
  );

  // Audit log
  db.prepare(`INSERT INTO transaction_log (transaction_id, action, details, user_id) VALUES (?, ?, ?, ?)`)
    .run(result.lastInsertRowid, 'Created', `${f.type} transaction created for $${parseFloat(f.amount).toLocaleString()}`, req.user.id);

  // If completed sale, update watch status and client totals
  if (f.status === 'Completed') {
    completeTransaction(db, result.lastInsertRowid, f, req.user.id);
  }

  const txn = db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(txn);
});

// Update transaction
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Transaction not found' });

  const fields = ['type','status','client_id','watch_id','amount','cost','profit','payment_method','notes'];
  const updates = [];
  const params = [];
  const changes = [];

  for (const f of fields) {
    if (req.body[f] !== undefined && req.body[f] !== existing[f]) {
      updates.push(`${f} = ?`);
      params.push(req.body[f]);
      changes.push(`${f}: ${existing[f]} → ${req.body[f]}`);
    }
  }

  // Recalculate profit if amount or cost changed
  if (req.body.amount !== undefined || req.body.cost !== undefined) {
    const amount = parseFloat(req.body.amount || existing.amount);
    const cost = parseFloat(req.body.cost || existing.cost);
    if (existing.type === 'Sale' || req.body.type === 'Sale') {
      updates.push('profit = ?');
      params.push(amount - cost);
    }
  }

  // Handle completion
  if (req.body.status === 'Completed' && existing.status !== 'Completed') {
    updates.push("completed_at = datetime('now')");
    const merged = { ...existing, ...req.body };
    completeTransaction(db, req.params.id, merged, req.user.id);
  }

  if (updates.length === 0) return res.json(existing);

  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);
  db.prepare(`UPDATE transactions SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  // Audit log
  if (changes.length > 0) {
    db.prepare(`INSERT INTO transaction_log (transaction_id, action, details, user_id) VALUES (?, ?, ?, ?)`)
      .run(req.params.id, 'Updated', changes.join('; '), req.user.id);
  }

  const txn = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
  res.json(txn);
});

// Delete transaction
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM transactions WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Transaction not found' });

  db.prepare(`INSERT INTO transaction_log (transaction_id, action, details, user_id) VALUES (?, ?, ?, ?)`)
    .run(req.params.id, 'Deleted', `Transaction #${req.params.id} deleted`, req.user.id);

  db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
  res.json({ message: 'Transaction deleted' });
});

function completeTransaction(db, txnId, data, userId) {
  // Update watch status
  if (data.watch_id && data.type === 'Sale') {
    db.prepare("UPDATE watches SET status = 'Sold', updated_at = datetime('now') WHERE id = ?").run(data.watch_id);
  }
  // Update client totals
  if (data.client_id && (data.type === 'Sale' || data.type === 'Purchase')) {
    db.prepare(`
      UPDATE clients SET
        total_spent = total_spent + ?,
        total_transactions = total_transactions + 1,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(parseFloat(data.amount), data.client_id);
  }
  // Audit log
  db.prepare(`INSERT INTO transaction_log (transaction_id, action, details, user_id) VALUES (?, ?, ?, ?)`)
    .run(txnId, 'Completed', `Transaction marked as completed`, userId);
}

module.exports = router;
