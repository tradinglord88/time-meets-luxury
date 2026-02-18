const express = require('express');
const { getDb } = require('../config/database');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// Overview KPIs
router.get('/overview', (req, res) => {
  const db = getDb();

  const revenue = db.prepare("SELECT COALESCE(SUM(amount),0) as val FROM transactions WHERE type='Sale' AND status='Completed'").get().val;
  const profit = db.prepare("SELECT COALESCE(SUM(profit),0) as val FROM transactions WHERE status='Completed'").get().val;
  const inventoryCount = db.prepare("SELECT COUNT(*) as val FROM watches WHERE status='In Stock'").get().val;
  const inventoryValue = db.prepare("SELECT COALESCE(SUM(selling_price),0) as val FROM watches WHERE status='In Stock'").get().val;
  const clientCount = db.prepare("SELECT COUNT(*) as val FROM clients").get().val;
  const upcomingAppointments = db.prepare("SELECT COUNT(*) as val FROM appointments WHERE date >= date('now') AND status='Scheduled'").get().val;
  const pendingTransactions = db.prepare("SELECT COUNT(*) as val FROM transactions WHERE status='Pending'").get().val;
  const newContacts = db.prepare("SELECT COUNT(*) as val FROM contact_submissions WHERE status='New'").get().val;

  res.json({
    revenue, profit, inventoryCount, inventoryValue,
    clientCount, upcomingAppointments, pendingTransactions, newContacts
  });
});

// Revenue over time (last 12 months)
router.get('/revenue', (req, res) => {
  const db = getDb();
  const data = db.prepare(`
    SELECT strftime('%Y-%m', completed_at) as month,
           SUM(CASE WHEN type='Sale' THEN amount ELSE 0 END) as revenue,
           SUM(profit) as profit
    FROM transactions
    WHERE status='Completed' AND completed_at IS NOT NULL
    GROUP BY month ORDER BY month ASC
    LIMIT 12
  `).all();
  res.json(data);
});

// Top brands by sales
router.get('/brands', (req, res) => {
  const db = getDb();
  const data = db.prepare(`
    SELECT w.brand, COUNT(*) as count, SUM(t.amount) as revenue
    FROM transactions t
    JOIN watches w ON t.watch_id = w.id
    WHERE t.type='Sale' AND t.status='Completed'
    GROUP BY w.brand ORDER BY revenue DESC
    LIMIT 10
  `).all();
  res.json(data);
});

// Monthly P&L
router.get('/pnl', (req, res) => {
  const db = getDb();
  const data = db.prepare(`
    SELECT strftime('%Y-%m', completed_at) as month,
           SUM(CASE WHEN type='Sale' THEN amount ELSE 0 END) as sales,
           SUM(CASE WHEN type='Purchase' THEN amount ELSE 0 END) as purchases,
           SUM(profit) as profit
    FROM transactions
    WHERE status='Completed' AND completed_at IS NOT NULL
    GROUP BY month ORDER BY month ASC
    LIMIT 12
  `).all();
  res.json(data);
});

// Client acquisition over time
router.get('/clients', (req, res) => {
  const db = getDb();
  const data = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count
    FROM clients
    GROUP BY month ORDER BY month ASC
    LIMIT 12
  `).all();
  res.json(data);
});

// Recent transactions
router.get('/recent-transactions', (req, res) => {
  const db = getDb();
  const txns = db.prepare(`
    SELECT t.*, c.first_name, c.last_name, w.brand, w.model
    FROM transactions t
    LEFT JOIN clients c ON t.client_id = c.id
    LEFT JOIN watches w ON t.watch_id = w.id
    ORDER BY t.created_at DESC LIMIT 10
  `).all();
  res.json(txns);
});

// Upcoming appointments
router.get('/upcoming-appointments', (req, res) => {
  const db = getDb();
  const apts = db.prepare(`
    SELECT a.*, c.first_name, c.last_name
    FROM appointments a
    LEFT JOIN clients c ON a.client_id = c.id
    WHERE a.date >= date('now') AND a.status = 'Scheduled'
    ORDER BY a.date ASC, a.time ASC LIMIT 5
  `).all();
  res.json(apts);
});

module.exports = router;
