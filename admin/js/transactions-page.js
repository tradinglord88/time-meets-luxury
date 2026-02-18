// ===========================
// Transactions Page
// ===========================

const TransactionsPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="page-header">
        <div>
          <h2>Transactions</h2>
          <p>Track all buys, sells, trades, and consignments</p>
        </div>
        <button class="btn btn-primary" onclick="TransactionsPage.showAddModal()">+ New Transaction</button>
      </div>
      <div class="txn-summary-bar" id="txnSummary"><div class="spinner"></div></div>
      <div class="filter-bar">
        <div class="search-bar">
          <input type="text" placeholder="Search transactions..." id="txnSearch" oninput="TransactionsPage.debouncedSearch()">
        </div>
        <select id="txnTypeFilter" onchange="TransactionsPage.loadTransactions()">
          <option value="">All Types</option>
          <option value="Sale">Sale</option>
          <option value="Purchase">Purchase</option>
          <option value="Trade">Trade</option>
          <option value="Consignment">Consignment</option>
        </select>
        <select id="txnStatusFilter" onchange="TransactionsPage.loadTransactions()">
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>
      <div class="card">
        <div class="table-wrapper" id="txnTable"><div class="spinner"></div></div>
      </div>
    `;
    this.debouncedSearch = Utils.debounce(() => this.loadTransactions(), 300);
    await this.loadTransactions();
  },

  async loadTransactions() {
    const params = Utils.buildQueryString({
      search: document.getElementById('txnSearch')?.value,
      type: document.getElementById('txnTypeFilter')?.value,
      status: document.getElementById('txnStatusFilter')?.value,
    });
    try {
      const { transactions, total, summary } = await API.getTransactions(params);

      // Summary bar
      document.getElementById('txnSummary').innerHTML = `
        <div class="txn-summary-item">
          <div class="txn-summary-label">Total Sales</div>
          <div class="txn-summary-value text-green">${Utils.formatCurrency(summary.total_sales)}</div>
        </div>
        <div class="txn-summary-item">
          <div class="txn-summary-label">Total Purchases</div>
          <div class="txn-summary-value text-red">${Utils.formatCurrency(summary.total_purchases)}</div>
        </div>
        <div class="txn-summary-item">
          <div class="txn-summary-label">Total Profit</div>
          <div class="txn-summary-value text-gold">${Utils.formatCurrency(summary.total_profit)}</div>
        </div>
        <div class="txn-summary-item">
          <div class="txn-summary-label">Pending</div>
          <div class="txn-summary-value">${summary.pending_count}</div>
        </div>
      `;

      const el = document.getElementById('txnTable');
      if (!transactions.length) {
        el.innerHTML = '<div class="empty-state"><div class="icon">💰</div><p>No transactions found</p></div>';
        return;
      }
      el.innerHTML = `<table>
        <thead><tr><th>Date</th><th>Type</th><th>Client</th><th>Watch</th><th>Amount</th><th>Profit</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${transactions.map(t => `<tr>
            <td>${Utils.formatDate(t.created_at)}</td>
            <td>${Utils.txnTypeIcon(t.type)} <span style="vertical-align:middle">${t.type}</span></td>
            <td>${t.first_name ? `${Utils.escapeHtml(t.first_name)} ${Utils.escapeHtml(t.last_name)}` : '—'}</td>
            <td>${t.brand ? `${Utils.escapeHtml(t.brand)} ${Utils.escapeHtml(t.model)}` : '—'}</td>
            <td class="fw-600">${Utils.formatCurrency(t.amount)}</td>
            <td class="${t.profit > 0 ? 'text-green' : ''}">${t.profit ? Utils.formatCurrency(t.profit) : '—'}</td>
            <td>${Utils.statusBadge(t.status)}</td>
            <td><button class="btn btn-secondary btn-sm" onclick="TransactionsPage.showDetail(${t.id})">View</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async showDetail(id) {
    try {
      const t = await API.getTransaction(id);
      Utils.showModal(`
        <div class="modal-header">
          <h3>Transaction #${t.id}</h3>
          <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:0.85rem;margin-bottom:20px">
            <div><span class="text-gray">Type:</span> ${t.type}</div>
            <div><span class="text-gray">Status:</span> ${Utils.statusBadge(t.status)}</div>
            <div><span class="text-gray">Client:</span> ${t.first_name ? `${Utils.escapeHtml(t.first_name)} ${Utils.escapeHtml(t.last_name)}` : '—'}</div>
            <div><span class="text-gray">Watch:</span> ${t.brand ? `${Utils.escapeHtml(t.brand)} ${Utils.escapeHtml(t.model)}` : '—'}</div>
            <div><span class="text-gray">Amount:</span> <strong>${Utils.formatCurrency(t.amount)}</strong></div>
            <div><span class="text-gray">Profit:</span> <strong class="text-green">${Utils.formatCurrency(t.profit)}</strong></div>
            <div><span class="text-gray">Payment:</span> ${Utils.escapeHtml(t.payment_method || '—')}</div>
            <div><span class="text-gray">Created by:</span> ${Utils.escapeHtml(t.created_by_name || '—')}</div>
            <div><span class="text-gray">Created:</span> ${Utils.formatDateTime(t.created_at)}</div>
            <div><span class="text-gray">Completed:</span> ${t.completed_at ? Utils.formatDateTime(t.completed_at) : '—'}</div>
          </div>
          ${t.notes ? `<div class="mb-2"><span class="text-gray">Notes:</span> ${Utils.escapeHtml(t.notes)}</div>` : ''}

          <h4 style="font-size:0.9rem;margin:16px 0 12px;padding-top:16px;border-top:1px solid var(--black-border)">Audit Trail</h4>
          <div class="audit-timeline">
            ${(t.audit_log || []).map(a => `
              <div class="audit-item">
                <div class="audit-dot ${a.action.toLowerCase()}">${a.action === 'Created' ? '+' : a.action === 'Completed' ? '✓' : a.action === 'Updated' ? '~' : '×'}</div>
                <div class="audit-content">
                  <div class="audit-action">${Utils.escapeHtml(a.action)}</div>
                  <div class="audit-details">${Utils.escapeHtml(a.details || '')}</div>
                  <div class="audit-meta">${Utils.escapeHtml(a.user_name || '')} · ${Utils.formatDateTime(a.created_at)}</div>
                </div>
              </div>
            `).join('') || '<div class="text-gray text-sm">No audit entries</div>'}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-danger btn-sm" onclick="TransactionsPage.confirmDelete(${t.id})">Delete</button>
          ${t.status === 'Pending' ? `<button class="btn btn-primary btn-sm" onclick="TransactionsPage.complete(${t.id})">Mark Completed</button>` : ''}
          <button class="btn btn-outline btn-sm" onclick="TransactionsPage.showEditModal(${t.id})">Edit</button>
        </div>
      `);
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  showAddModal() { this._showFormModal('New Transaction', {}); },

  async showEditModal(id) {
    Utils.closeModal();
    const t = await API.getTransaction(id);
    this._showFormModal('Edit Transaction', t);
  },

  _showFormModal(title, t) {
    Utils.showModal(`
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="txnForm">
          <div class="form-row">
            <div class="form-group"><label>Type *</label>
              <select class="form-control" name="type" required>
                ${['Sale','Purchase','Trade','Consignment'].map(ty => `<option value="${ty}" ${t.type === ty ? 'selected' : ''}>${ty}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Status</label>
              <select class="form-control" name="status">
                ${['Pending','Completed','Cancelled'].map(s => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Client ID</label><input class="form-control" name="client_id" type="number" value="${t.client_id || ''}"></div>
            <div class="form-group"><label>Watch ID</label><input class="form-control" name="watch_id" type="number" value="${t.watch_id || ''}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Amount *</label><input class="form-control" name="amount" type="number" step="0.01" value="${t.amount || ''}" required></div>
            <div class="form-group"><label>Cost</label><input class="form-control" name="cost" type="number" step="0.01" value="${t.cost || ''}"></div>
          </div>
          <div class="form-group"><label>Payment Method</label>
            <select class="form-control" name="payment_method">
              <option value="">Select...</option>
              ${['Wire Transfer','Credit Card','E-Transfer','Cash','Trade + Cash','Other'].map(p => `<option value="${p}" ${t.payment_method === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Notes</label><textarea class="form-control" name="notes">${Utils.escapeHtml(t.notes || '')}</textarea></div>
          <input type="hidden" name="id" value="${t.id || ''}">
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="TransactionsPage.saveTxn()">Save</button>
      </div>
    `);
  },

  async saveTxn() {
    const form = document.getElementById('txnForm');
    const data = Object.fromEntries(new FormData(form));
    const id = data.id; delete data.id;
    if (data.amount) data.amount = parseFloat(data.amount);
    if (data.cost) data.cost = parseFloat(data.cost);
    if (data.client_id) data.client_id = parseInt(data.client_id); else delete data.client_id;
    if (data.watch_id) data.watch_id = parseInt(data.watch_id); else delete data.watch_id;
    try {
      if (id) { await API.updateTransaction(id, data); Utils.toast('Transaction updated'); }
      else { await API.createTransaction(data); Utils.toast('Transaction created'); }
      Utils.closeModal();
      this.loadTransactions();
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async complete(id) {
    try {
      await API.updateTransaction(id, { status: 'Completed' });
      Utils.closeModal();
      Utils.toast('Transaction completed');
      this.loadTransactions();
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async confirmDelete(id) {
    if (!confirm('Delete this transaction?')) return;
    try {
      await API.deleteTransaction(id);
      Utils.closeModal();
      Utils.toast('Transaction deleted');
      this.loadTransactions();
    } catch (err) { Utils.toast(err.message, 'error'); }
  }
};
