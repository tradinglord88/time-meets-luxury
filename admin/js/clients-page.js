// ===========================
// Clients Management Page
// ===========================

const ClientsPage = {
  currentView: 'list',
  currentClientId: null,

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="page-header">
        <div>
          <h2>Clients</h2>
          <p>Manage your client relationships</p>
        </div>
        <button class="btn btn-primary" onclick="ClientsPage.showAddModal()">+ Add Client</button>
      </div>
      <div class="filter-bar">
        <div class="search-bar">
          <input type="text" placeholder="Search clients..." id="clientSearch" oninput="ClientsPage.debouncedSearch()">
        </div>
        <select id="clientTierFilter" onchange="ClientsPage.loadClients()">
          <option value="">All Tiers</option>
          <option value="Platinum">Platinum</option>
          <option value="Gold">Gold</option>
          <option value="Silver">Silver</option>
          <option value="Standard">Standard</option>
        </select>
        <select id="clientSort" onchange="ClientsPage.loadClients()">
          <option value="created_at">Newest</option>
          <option value="total_spent">Top Spenders</option>
          <option value="first_name">Name A-Z</option>
        </select>
      </div>
      <div class="card">
        <div id="clientList"><div class="spinner"></div></div>
      </div>
    `;
    this.debouncedSearch = Utils.debounce(() => this.loadClients(), 300);
    await this.loadClients();
  },

  async loadClients() {
    const params = Utils.buildQueryString({
      search: document.getElementById('clientSearch')?.value,
      vip_tier: document.getElementById('clientTierFilter')?.value,
      sort: document.getElementById('clientSort')?.value,
      order: document.getElementById('clientSort')?.value === 'first_name' ? 'asc' : 'desc'
    });
    try {
      const { clients, total } = await API.getClients(params);
      const el = document.getElementById('clientList');
      if (!clients.length) {
        el.innerHTML = '<div class="empty-state"><div class="icon">👥</div><p>No clients found</p></div>';
        return;
      }
      el.innerHTML = clients.map(c => `
        <div class="client-list-item" onclick="ClientsPage.showDetail(${c.id})">
          <div class="client-avatar ${c.vip_tier.toLowerCase()}">${Utils.initials(c.first_name, c.last_name)}</div>
          <div class="client-info">
            <div class="client-name">${Utils.escapeHtml(c.first_name)} ${Utils.escapeHtml(c.last_name)} ${Utils.tierBadge(c.vip_tier)}</div>
            <div class="client-meta">
              <span>${Utils.escapeHtml(c.email || '')}</span>
              <span>${Utils.escapeHtml(c.phone || '')}</span>
              <span>${Utils.escapeHtml(c.city || '')}</span>
            </div>
          </div>
          <div class="client-stats">
            <div class="client-spent">${Utils.formatCurrency(c.total_spent)}</div>
            <div class="client-txns">${c.total_transactions} transactions</div>
          </div>
        </div>
      `).join('');
    } catch (err) {
      Utils.toast(err.message, 'error');
    }
  },

  async showDetail(id) {
    this.currentClientId = id;
    try {
      const c = await API.getClient(id);
      document.getElementById('pageContent').innerHTML = `
        <div style="margin-bottom:16px">
          <a href="#" onclick="ClientsPage.render();return false" style="font-size:0.85rem">← Back to Clients</a>
        </div>
        <div class="client-detail-header">
          <div class="client-detail-avatar client-avatar ${c.vip_tier.toLowerCase()}" style="width:72px;height:72px;font-size:1.5rem">
            ${Utils.initials(c.first_name, c.last_name)}
          </div>
          <div class="client-detail-info">
            <h2>${Utils.escapeHtml(c.first_name)} ${Utils.escapeHtml(c.last_name)} ${Utils.tierBadge(c.vip_tier)}</h2>
            <div class="detail-meta">
              <span>✉ ${Utils.escapeHtml(c.email || 'No email')}</span>
              <span>📞 ${Utils.escapeHtml(c.phone || 'No phone')}</span>
              <span>📍 ${Utils.escapeHtml(c.city || '')}${c.province ? ', ' + c.province : ''}</span>
              <span>💰 ${Utils.formatCurrency(c.total_spent)} spent</span>
            </div>
          </div>
          <div class="client-detail-actions">
            <button class="btn btn-outline btn-sm" onclick="ClientsPage.showEditModal(${c.id})">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="ClientsPage.confirmDelete(${c.id})">Delete</button>
          </div>
        </div>

        <div class="tabs">
          <button class="tab active" onclick="ClientsPage.switchTab(this,'tab-info')">Info</button>
          <button class="tab" onclick="ClientsPage.switchTab(this,'tab-notes')">Notes (${c.notes?.length || 0})</button>
          <button class="tab" onclick="ClientsPage.switchTab(this,'tab-purchases')">Purchases (${c.transactions?.length || 0})</button>
          <button class="tab" onclick="ClientsPage.switchTab(this,'tab-appointments')">Appointments (${c.appointments?.length || 0})</button>
        </div>

        <div class="tab-content active" id="tab-info">
          <div class="card">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
              <div>
                <div class="text-sm text-gray mb-1">Preferred Brands</div>
                <div>${Utils.escapeHtml(c.preferred_brands || 'Not specified')}</div>
              </div>
              <div>
                <div class="text-sm text-gray mb-1">Source</div>
                <div>${Utils.escapeHtml(c.source || 'Unknown')}</div>
              </div>
              <div>
                <div class="text-sm text-gray mb-1">Address</div>
                <div>${Utils.escapeHtml(c.address || '')} ${Utils.escapeHtml(c.city || '')} ${Utils.escapeHtml(c.province || '')} ${Utils.escapeHtml(c.postal_code || '')}</div>
              </div>
              <div>
                <div class="text-sm text-gray mb-1">Member Since</div>
                <div>${Utils.formatDate(c.created_at)}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="tab-content" id="tab-notes">
          <div class="card">
            <div style="margin-bottom:16px">
              <button class="btn btn-primary btn-sm" onclick="ClientsPage.showAddNoteModal(${c.id})">+ Add Note</button>
            </div>
            <div class="notes-timeline">
              ${(c.notes || []).length ? c.notes.map(n => `
                <div class="note-item">
                  ${Utils.noteTypeIcon(n.type)}
                  <div class="note-content">
                    <div class="note-header">
                      <span class="note-author">${Utils.escapeHtml(n.user_name || 'Staff')} · <span class="badge badge-${n.type === 'call' ? 'success' : n.type === 'email' ? 'info' : n.type === 'meeting' ? 'purple' : 'warning'}">${n.type}</span></span>
                      <span class="note-date">${Utils.formatDate(n.created_at)}</span>
                    </div>
                    <div class="note-text">${Utils.escapeHtml(n.content)}</div>
                  </div>
                </div>
              `).join('') : '<div class="empty-state"><p>No notes yet</p></div>'}
            </div>
          </div>
        </div>

        <div class="tab-content" id="tab-purchases">
          <div class="card">
            ${(c.transactions || []).length ? `<table><thead><tr><th>Date</th><th>Type</th><th>Watch</th><th>Amount</th><th>Status</th></tr></thead><tbody>
              ${c.transactions.map(t => `<tr>
                <td>${Utils.formatDate(t.created_at)}</td>
                <td>${t.type}</td>
                <td>${t.brand ? `${Utils.escapeHtml(t.brand)} ${Utils.escapeHtml(t.model)}` : '—'}</td>
                <td class="fw-600">${Utils.formatCurrency(t.amount)}</td>
                <td>${Utils.statusBadge(t.status)}</td>
              </tr>`).join('')}
            </tbody></table>` : '<div class="empty-state"><p>No purchase history</p></div>'}
          </div>
        </div>

        <div class="tab-content" id="tab-appointments">
          <div class="card">
            ${(c.appointments || []).length ? `<table><thead><tr><th>Date</th><th>Time</th><th>Title</th><th>Type</th><th>Status</th></tr></thead><tbody>
              ${c.appointments.map(a => `<tr>
                <td>${Utils.formatDate(a.date)}</td>
                <td>${Utils.formatTime(a.time)}</td>
                <td>${Utils.escapeHtml(a.title)}</td>
                <td>${a.type}</td>
                <td>${Utils.statusBadge(a.status)}</td>
              </tr>`).join('')}
            </tbody></table>` : '<div class="empty-state"><p>No appointments</p></div>'}
          </div>
        </div>
      `;
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  switchTab(btn, tabId) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(tabId).classList.add('active');
  },

  showAddModal() {
    this._showFormModal('Add New Client', {});
  },

  async showEditModal(id) {
    const c = await API.getClient(id);
    this._showFormModal('Edit Client', c);
  },

  _showFormModal(title, c) {
    Utils.showModal(`
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="clientForm">
          <div class="form-row">
            <div class="form-group"><label>First Name *</label><input class="form-control" name="first_name" value="${Utils.escapeHtml(c.first_name || '')}" required></div>
            <div class="form-group"><label>Last Name *</label><input class="form-control" name="last_name" value="${Utils.escapeHtml(c.last_name || '')}" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Email</label><input class="form-control" name="email" type="email" value="${Utils.escapeHtml(c.email || '')}"></div>
            <div class="form-group"><label>Phone</label><input class="form-control" name="phone" value="${Utils.escapeHtml(c.phone || '')}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>City</label><input class="form-control" name="city" value="${Utils.escapeHtml(c.city || '')}"></div>
            <div class="form-group"><label>Province</label><input class="form-control" name="province" value="${Utils.escapeHtml(c.province || '')}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Postal Code</label><input class="form-control" name="postal_code" value="${Utils.escapeHtml(c.postal_code || '')}"></div>
            <div class="form-group">
              <label>VIP Tier</label>
              <select class="form-control" name="vip_tier">
                ${['Standard','Silver','Gold','Platinum'].map(t => `<option value="${t}" ${c.vip_tier === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group"><label>Preferred Brands</label><input class="form-control" name="preferred_brands" value="${Utils.escapeHtml(c.preferred_brands || '')}" placeholder="Rolex, Omega, etc."></div>
          <div class="form-group">
            <label>Source</label>
            <select class="form-control" name="source">
              ${['Walk-in','Website','Referral','Instagram','Phone','Other'].map(s => `<option value="${s}" ${c.source === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <input type="hidden" name="id" value="${c.id || ''}">
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="ClientsPage.saveClient()">Save Client</button>
      </div>
    `);
  },

  async saveClient() {
    const form = document.getElementById('clientForm');
    const data = Object.fromEntries(new FormData(form));
    const id = data.id; delete data.id;
    try {
      if (id) { await API.updateClient(id, data); Utils.toast('Client updated'); this.showDetail(id); }
      else { const c = await API.createClient(data); Utils.toast('Client created'); this.showDetail(c.id); }
      Utils.closeModal();
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  showAddNoteModal(clientId) {
    Utils.showModal(`
      <div class="modal-header">
        <h3>Add Note</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="noteForm">
          <div class="form-group">
            <label>Type</label>
            <select class="form-control" name="type">
              <option value="note">Note</option>
              <option value="call">Phone Call</option>
              <option value="email">Email</option>
              <option value="meeting">Meeting</option>
            </select>
          </div>
          <div class="form-group"><label>Content *</label><textarea class="form-control" name="content" rows="4" required placeholder="What was discussed..."></textarea></div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="ClientsPage.saveNote(${clientId})">Save Note</button>
      </div>
    `);
  },

  async saveNote(clientId) {
    const form = document.getElementById('noteForm');
    const data = Object.fromEntries(new FormData(form));
    try {
      await API.addClientNote(clientId, data);
      Utils.closeModal();
      Utils.toast('Note added');
      this.showDetail(clientId);
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async confirmDelete(id) {
    if (!confirm('Are you sure you want to delete this client? This cannot be undone.')) return;
    try {
      await API.deleteClient(id);
      Utils.toast('Client deleted');
      this.render();
    } catch (err) { Utils.toast(err.message, 'error'); }
  }
};
