// ===========================
// Calendar & Appointments Page
// ===========================

const CalendarPage = {
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear(),
  selectedDate: null,
  calendarData: {},

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="page-header">
        <div>
          <h2>Calendar & Appointments</h2>
          <p>Schedule and manage client appointments</p>
        </div>
        <button class="btn btn-primary" onclick="CalendarPage.showAddModal()">+ New Appointment</button>
      </div>
      <div class="calendar-wrapper">
        <div class="calendar-main">
          <div class="card">
            <div class="calendar-header">
              <div class="calendar-nav">
                <button onclick="CalendarPage.prevMonth()">‹</button>
                <span class="calendar-month-title" id="calendarTitle"></span>
                <button onclick="CalendarPage.nextMonth()">›</button>
              </div>
              <button class="btn btn-secondary btn-sm" onclick="CalendarPage.goToToday()">Today</button>
            </div>
            <div class="calendar-grid" id="calendarGrid"></div>
            <div class="apt-legend">
              <div class="legend-item"><div class="legend-dot" style="background:var(--blue)"></div> Consultation</div>
              <div class="legend-item"><div class="legend-dot" style="background:var(--gold)"></div> Viewing</div>
              <div class="legend-item"><div class="legend-dot" style="background:var(--green)"></div> Service</div>
              <div class="legend-item"><div class="legend-dot" style="background:var(--purple)"></div> Appraisal</div>
            </div>
          </div>
        </div>
        <div class="calendar-sidebar">
          <div class="card">
            <div class="card-header"><h3 id="sidebarTitle">Upcoming</h3></div>
            <div id="sidebarAppointments"><div class="spinner"></div></div>
          </div>
        </div>
      </div>
    `;
    await this.loadCalendar();
    await this.loadUpcoming();
  },

  async loadCalendar() {
    document.getElementById('calendarTitle').textContent =
      `${Utils.getMonthName(this.currentMonth)} ${this.currentYear}`;

    try {
      const { dates } = await API.getCalendar(this.currentMonth + 1, this.currentYear);
      this.calendarData = {};
      dates.forEach(d => { this.calendarData[d.date] = d; });
    } catch (err) { console.error(err); }

    this.renderGrid();
  },

  renderGrid() {
    const grid = document.getElementById('calendarGrid');
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    let html = days.map(d => `<div class="calendar-day-header">${d}</div>`).join('');

    const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const daysInMonth = new Date(this.currentYear, this.currentMonth + 1, 0).getDate();
    const prevDays = new Date(this.currentYear, this.currentMonth, 0).getDate();
    const today = new Date().toISOString().split('T')[0];

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      html += `<div class="calendar-day other-month"><span class="day-number">${prevDays - i}</span></div>`;
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = dateStr === today;
      const isSelected = dateStr === this.selectedDate;
      const data = this.calendarData[dateStr];
      let dots = '';
      if (data && data.types) {
        const types = data.types.split(',');
        dots = `<div class="day-dots">${types.map(t => `<div class="apt-dot ${t.toLowerCase()}"></div>`).join('')}</div>`;
      }
      html += `<div class="calendar-day${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}" onclick="CalendarPage.selectDate('${dateStr}')">
        <span class="day-number">${d}</span>${dots}
      </div>`;
    }

    // Fill remaining
    const totalCells = firstDay + daysInMonth;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remaining; i++) {
      html += `<div class="calendar-day other-month"><span class="day-number">${i}</span></div>`;
    }

    grid.innerHTML = html;
  },

  async selectDate(dateStr) {
    this.selectedDate = dateStr;
    this.renderGrid();
    const d = new Date(dateStr + 'T12:00:00');
    document.getElementById('sidebarTitle').textContent =
      d.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });

    try {
      const { appointments } = await API.getAppointments(`date=${dateStr}`);
      const el = document.getElementById('sidebarAppointments');
      if (!appointments.length) {
        el.innerHTML = '<div class="empty-state" style="padding:20px"><p>No appointments this day</p></div>';
        return;
      }
      el.innerHTML = appointments.map(a => `
        <div class="calendar-apt-item ${a.type.toLowerCase()}" onclick="CalendarPage.showDetail(${a.id})">
          <div class="calendar-apt-title">${Utils.escapeHtml(a.title)}</div>
          <div class="calendar-apt-meta">
            ${Utils.formatTime(a.time)} · ${a.duration}min · ${a.type}<br>
            ${a.first_name ? `${Utils.escapeHtml(a.first_name)} ${Utils.escapeHtml(a.last_name)}` : ''}
            ${a.staff_name ? ` · ${Utils.escapeHtml(a.staff_name)}` : ''}
          </div>
        </div>
      `).join('');
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async loadUpcoming() {
    try {
      const apts = await API.upcomingAppointments();
      const el = document.getElementById('sidebarAppointments');
      if (!apts.length) {
        el.innerHTML = '<div class="empty-state" style="padding:20px"><p>No upcoming appointments</p></div>';
        return;
      }
      el.innerHTML = apts.map(a => `
        <div class="calendar-apt-item ${a.type.toLowerCase()}" onclick="CalendarPage.showDetail(${a.id})">
          <div class="calendar-apt-title">${Utils.escapeHtml(a.title)}</div>
          <div class="calendar-apt-meta">
            ${Utils.formatDate(a.date)} · ${Utils.formatTime(a.time)} · ${a.type}<br>
            ${a.first_name ? `${Utils.escapeHtml(a.first_name)} ${Utils.escapeHtml(a.last_name)}` : ''}
          </div>
        </div>
      `).join('');
    } catch (err) { console.error(err); }
  },

  prevMonth() {
    this.currentMonth--;
    if (this.currentMonth < 0) { this.currentMonth = 11; this.currentYear--; }
    this.loadCalendar();
  },

  nextMonth() {
    this.currentMonth++;
    if (this.currentMonth > 11) { this.currentMonth = 0; this.currentYear++; }
    this.loadCalendar();
  },

  goToToday() {
    const now = new Date();
    this.currentMonth = now.getMonth();
    this.currentYear = now.getFullYear();
    this.selectedDate = now.toISOString().split('T')[0];
    this.loadCalendar();
    this.selectDate(this.selectedDate);
  },

  async showDetail(id) {
    try {
      const a = await API.getAppointment(id);
      Utils.showModal(`
        <div class="modal-header">
          <h3>${Utils.escapeHtml(a.title)}</h3>
          <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
        </div>
        <div class="modal-body">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:0.85rem">
            <div><span class="text-gray">Type:</span> ${a.type}</div>
            <div><span class="text-gray">Status:</span> ${Utils.statusBadge(a.status)}</div>
            <div><span class="text-gray">Date:</span> ${Utils.formatDate(a.date)}</div>
            <div><span class="text-gray">Time:</span> ${Utils.formatTime(a.time)}</div>
            <div><span class="text-gray">Duration:</span> ${a.duration} minutes</div>
            <div><span class="text-gray">Staff:</span> ${Utils.escapeHtml(a.staff_name || '—')}</div>
            <div><span class="text-gray">Client:</span> ${a.first_name ? `${Utils.escapeHtml(a.first_name)} ${Utils.escapeHtml(a.last_name)}` : '—'}</div>
            <div><span class="text-gray">Phone:</span> ${Utils.escapeHtml(a.phone || '—')}</div>
          </div>
          ${a.notes ? `<div class="mt-2"><span class="text-gray">Notes:</span><br>${Utils.escapeHtml(a.notes)}</div>` : ''}
        </div>
        <div class="modal-footer">
          <button class="btn btn-danger btn-sm" onclick="CalendarPage.confirmDelete(${a.id})">Delete</button>
          <button class="btn btn-outline btn-sm" onclick="CalendarPage.showEditModal(${a.id})">Edit</button>
          ${a.status === 'Scheduled' ? `
            <button class="btn btn-primary btn-sm" onclick="CalendarPage.updateStatus(${a.id},'Completed')">Complete</button>
            <button class="btn btn-secondary btn-sm" onclick="CalendarPage.updateStatus(${a.id},'Cancelled')">Cancel</button>
          ` : ''}
        </div>
      `);
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  showAddModal() { this._showFormModal('New Appointment', {}); },

  async showEditModal(id) {
    Utils.closeModal();
    const a = await API.getAppointment(id);
    this._showFormModal('Edit Appointment', a);
  },

  _showFormModal(title, a) {
    const defaultDate = this.selectedDate || new Date().toISOString().split('T')[0];
    Utils.showModal(`
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="aptForm">
          <div class="form-group"><label>Title *</label><input class="form-control" name="title" value="${Utils.escapeHtml(a.title || '')}" required placeholder="Appointment title"></div>
          <div class="form-row">
            <div class="form-group"><label>Type</label>
              <select class="form-control" name="type">
                ${['Consultation','Viewing','Service','Appraisal'].map(t => `<option value="${t}" ${a.type === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Client ID</label><input class="form-control" name="client_id" type="number" value="${a.client_id || ''}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Date *</label><input class="form-control" name="date" type="date" value="${a.date || defaultDate}" required></div>
            <div class="form-group"><label>Time *</label><input class="form-control" name="time" type="time" value="${a.time || '10:00'}" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Duration (min)</label><input class="form-control" name="duration" type="number" value="${a.duration || 60}"></div>
            <div class="form-group"><label>Status</label>
              <select class="form-control" name="status">
                ${['Scheduled','Completed','Cancelled','No Show'].map(s => `<option value="${s}" ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group"><label>Notes</label><textarea class="form-control" name="notes">${Utils.escapeHtml(a.notes || '')}</textarea></div>
          <input type="hidden" name="id" value="${a.id || ''}">
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="CalendarPage.saveApt()">Save</button>
      </div>
    `);
  },

  async saveApt() {
    const form = document.getElementById('aptForm');
    const data = Object.fromEntries(new FormData(form));
    const id = data.id; delete data.id;
    if (data.duration) data.duration = parseInt(data.duration);
    if (data.client_id) data.client_id = parseInt(data.client_id); else delete data.client_id;
    try {
      if (id) { await API.updateAppointment(id, data); Utils.toast('Appointment updated'); }
      else { await API.createAppointment(data); Utils.toast('Appointment created'); }
      Utils.closeModal();
      this.loadCalendar();
      if (this.selectedDate) this.selectDate(this.selectedDate);
      else this.loadUpcoming();
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async updateStatus(id, status) {
    try {
      await API.updateAppointment(id, { status });
      Utils.closeModal();
      Utils.toast(`Appointment ${status.toLowerCase()}`);
      this.loadCalendar();
      if (this.selectedDate) this.selectDate(this.selectedDate);
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async confirmDelete(id) {
    if (!confirm('Delete this appointment?')) return;
    try {
      await API.deleteAppointment(id);
      Utils.closeModal();
      Utils.toast('Appointment deleted');
      this.loadCalendar();
      if (this.selectedDate) this.selectDate(this.selectedDate);
      else this.loadUpcoming();
    } catch (err) { Utils.toast(err.message, 'error'); }
  }
};
