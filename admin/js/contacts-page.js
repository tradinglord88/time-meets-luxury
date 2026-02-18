// ===========================
// Contact Submissions Page
// ===========================

const ContactsPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="page-header">
        <div>
          <h2>Contact Form Submissions</h2>
          <p>Inquiries from the public website</p>
        </div>
      </div>
      <div class="filter-bar">
        <select id="contactStatusFilter" onchange="ContactsPage.loadContacts()">
          <option value="">All Status</option>
          <option value="New">New</option>
          <option value="Read">Read</option>
          <option value="Responded">Responded</option>
          <option value="Archived">Archived</option>
        </select>
      </div>
      <div class="card">
        <div id="contactList"><div class="spinner"></div></div>
      </div>
    `;
    await this.loadContacts();
  },

  _submissions: [],

  async loadContacts() {
    const status = document.getElementById('contactStatusFilter')?.value;
    try {
      const { submissions } = await API.getContacts(status ? `status=${status}` : '');
      this._submissions = submissions;
      const el = document.getElementById('contactList');
      if (!submissions.length) {
        el.innerHTML = '<div class="empty-state"><div class="icon">📩</div><p>No submissions</p></div>';
        return;
      }
      el.innerHTML = `<table>
        <thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Interest</th><th>Status</th><th></th></tr></thead>
        <tbody>
          ${submissions.map(s => `<tr>
            <td>${Utils.formatDate(s.created_at)}</td>
            <td>${Utils.escapeHtml(s.first_name)} ${Utils.escapeHtml(s.last_name)}</td>
            <td>${Utils.escapeHtml(s.email)}</td>
            <td>${Utils.escapeHtml(s.interest || '—')}</td>
            <td>${Utils.statusBadge(s.status)}</td>
            <td><button class="btn btn-secondary btn-sm" onclick="ContactsPage.showDetailById(${s.id})">View</button></td>
          </tr>`).join('')}
        </tbody>
      </table>`;

      // Update badge
      const newCount = submissions.filter(s => s.status === 'New').length;
      const badge = document.getElementById('contactBadge');
      if (newCount > 0) { badge.textContent = newCount; badge.style.display = ''; }
      else { badge.style.display = 'none'; }
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  showDetailById(id) {
    const s = this._submissions.find(sub => sub.id === id);
    if (s) this.showDetail(id, s);
  },

  showDetail(id, s) {
    Utils.showModal(`
      <div class="modal-header">
        <h3>Contact Submission</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:0.85rem;margin-bottom:16px">
          <div><span class="text-gray">Name:</span> ${Utils.escapeHtml(s.first_name)} ${Utils.escapeHtml(s.last_name)}</div>
          <div><span class="text-gray">Email:</span> ${Utils.escapeHtml(s.email)}</div>
          <div><span class="text-gray">Phone:</span> ${Utils.escapeHtml(s.phone || '—')}</div>
          <div><span class="text-gray">Interest:</span> ${Utils.escapeHtml(s.interest || '—')}</div>
          <div><span class="text-gray">Date:</span> ${Utils.formatDateTime(s.created_at)}</div>
          <div><span class="text-gray">Status:</span> ${Utils.statusBadge(s.status)}</div>
        </div>
        <div style="background:var(--black);padding:16px;border-radius:8px;font-size:0.88rem;line-height:1.6">
          ${Utils.escapeHtml(s.message)}
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary btn-sm" onclick="ContactsPage.updateStatus(${id},'Archived')">Archive</button>
        <button class="btn btn-outline btn-sm" onclick="ContactsPage.updateStatus(${id},'Read')">Mark Read</button>
        <button class="btn btn-primary btn-sm" onclick="ContactsPage.updateStatus(${id},'Responded')">Mark Responded</button>
      </div>
    `);
  },

  async updateStatus(id, status) {
    try {
      await API.updateContact(id, { status });
      Utils.closeModal();
      Utils.toast(`Marked as ${status}`);
      this.loadContacts();
    } catch (err) { Utils.toast(err.message, 'error'); }
  }
};
