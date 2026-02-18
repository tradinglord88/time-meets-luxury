// ===========================
// Dashboard / Analytics Page
// ===========================

const DashboardPage = {
  charts: {},

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="kpi-grid" id="kpiGrid"><div class="spinner"></div></div>
      <div class="dashboard-grid">
        <div class="card">
          <div class="card-header"><h3>Revenue Trend</h3></div>
          <div class="chart-container"><canvas id="revenueChart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Top Brands by Sales</h3></div>
          <div class="chart-container"><canvas id="brandsChart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Monthly P&L</h3></div>
          <div class="chart-container"><canvas id="pnlChart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Client Acquisition</h3></div>
          <div class="chart-container"><canvas id="clientsChart"></canvas></div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Recent Transactions</h3></div>
          <div id="recentTxns"><div class="spinner"></div></div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Upcoming Appointments</h3></div>
          <div id="upcomingApts"><div class="spinner"></div></div>
        </div>
      </div>
    `;

    this.destroyCharts();
    await Promise.all([
      this.loadKPIs(),
      this.loadRevenueChart(),
      this.loadBrandsChart(),
      this.loadPnlChart(),
      this.loadClientsChart(),
      this.loadRecentTransactions(),
      this.loadUpcomingAppointments()
    ]);
  },

  destroyCharts() {
    Object.values(this.charts).forEach(c => c.destroy());
    this.charts = {};
  },

  async loadKPIs() {
    try {
      const d = await API.analyticsOverview();
      document.getElementById('kpiGrid').innerHTML = `
        <div class="kpi-card">
          <div class="kpi-icon gold">💰</div>
          <div class="kpi-label">Total Revenue</div>
          <div class="kpi-value">${Utils.formatCurrency(d.revenue)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green">📈</div>
          <div class="kpi-label">Total Profit</div>
          <div class="kpi-value">${Utils.formatCurrency(d.profit)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon blue">⌚</div>
          <div class="kpi-label">In Stock</div>
          <div class="kpi-value">${d.inventoryCount}</div>
          <div class="kpi-change text-gray">${Utils.formatCurrency(d.inventoryValue)} value</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon purple">👥</div>
          <div class="kpi-label">Total Clients</div>
          <div class="kpi-value">${d.clientCount}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon orange">📅</div>
          <div class="kpi-label">Upcoming Appointments</div>
          <div class="kpi-value">${d.upcomingAppointments}</div>
        </div>
      `;
    } catch (err) { console.error('KPI error:', err); }
  },

  chartDefaults() {
    return {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#888', font: { size: 11 } } } },
      scales: {
        x: { ticks: { color: '#666', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#666', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    };
  },

  async loadRevenueChart() {
    try {
      const data = await API.analyticsRevenue();
      const ctx = document.getElementById('revenueChart');
      if (!ctx) return;
      this.charts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
          labels: data.map(d => d.month),
          datasets: [{
            label: 'Revenue', data: data.map(d => d.revenue),
            borderColor: '#c9a84c', backgroundColor: 'rgba(201,168,76,0.1)',
            fill: true, tension: 0.4
          }, {
            label: 'Profit', data: data.map(d => d.profit),
            borderColor: '#2ecc71', backgroundColor: 'rgba(46,204,113,0.1)',
            fill: true, tension: 0.4
          }]
        },
        options: this.chartDefaults()
      });
    } catch (err) { console.error('Revenue chart error:', err); }
  },

  async loadBrandsChart() {
    try {
      const data = await API.analyticsBrands();
      const ctx = document.getElementById('brandsChart');
      if (!ctx) return;
      const colors = ['#c9a84c','#e2c97e','#a8872e','#3498db','#2ecc71','#e74c3c','#9b59b6','#f39c12','#1abc9c','#e67e22'];
      this.charts.brands = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: data.map(d => d.brand),
          datasets: [{ data: data.map(d => d.revenue), backgroundColor: colors.slice(0, data.length), borderWidth: 0 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'right', labels: { color: '#888', font: { size: 11 }, padding: 12 } } }
        }
      });
    } catch (err) { console.error('Brands chart error:', err); }
  },

  async loadPnlChart() {
    try {
      const data = await API.analyticsPnl();
      const ctx = document.getElementById('pnlChart');
      if (!ctx) return;
      this.charts.pnl = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.month),
          datasets: [{
            label: 'Sales', data: data.map(d => d.sales),
            backgroundColor: 'rgba(201,168,76,0.7)'
          }, {
            label: 'Purchases', data: data.map(d => d.purchases),
            backgroundColor: 'rgba(231,76,60,0.7)'
          }, {
            label: 'Profit', data: data.map(d => d.profit),
            backgroundColor: 'rgba(46,204,113,0.7)'
          }]
        },
        options: this.chartDefaults()
      });
    } catch (err) { console.error('PnL chart error:', err); }
  },

  async loadClientsChart() {
    try {
      const data = await API.analyticsClients();
      const ctx = document.getElementById('clientsChart');
      if (!ctx) return;
      this.charts.clients = new Chart(ctx, {
        type: 'line',
        data: {
          labels: data.map(d => d.month),
          datasets: [{
            label: 'New Clients', data: data.map(d => d.count),
            borderColor: '#3498db', backgroundColor: 'rgba(52,152,219,0.1)',
            fill: true, tension: 0.4
          }]
        },
        options: this.chartDefaults()
      });
    } catch (err) { console.error('Clients chart error:', err); }
  },

  async loadRecentTransactions() {
    try {
      const txns = await API.recentTransactions();
      const el = document.getElementById('recentTxns');
      if (!txns.length) { el.innerHTML = '<div class="empty-state"><p>No transactions yet</p></div>'; return; }
      el.innerHTML = txns.slice(0, 8).map(t => `
        <div class="recent-txn-row">
          <div class="txn-info">
            ${Utils.txnTypeIcon(t.type)}
            <div class="txn-details">
              <div class="txn-title">${t.brand ? `${Utils.escapeHtml(t.brand)} ${Utils.escapeHtml(t.model)}` : t.type}</div>
              <div class="txn-sub">${t.first_name ? `${Utils.escapeHtml(t.first_name)} ${Utils.escapeHtml(t.last_name)}` : '—'} · ${Utils.timeAgo(t.created_at)}</div>
            </div>
          </div>
          <div class="txn-amount ${t.type === 'Sale' ? 'positive' : ''}">${Utils.formatCurrency(t.amount)}</div>
        </div>
      `).join('');
    } catch (err) { console.error('Recent txns error:', err); }
  },

  async loadUpcomingAppointments() {
    try {
      const apts = await API.upcomingAppointments();
      const el = document.getElementById('upcomingApts');
      if (!apts.length) { el.innerHTML = '<div class="empty-state"><p>No upcoming appointments</p></div>'; return; }
      el.innerHTML = apts.map(a => {
        const d = new Date(a.date);
        return `
        <div class="apt-item">
          <div class="apt-date-box">
            <div class="day">${d.getDate()}</div>
            <div class="month">${Utils.getMonthName(d.getMonth()).substring(0,3)}</div>
          </div>
          <div class="apt-details">
            <div class="apt-title">${Utils.escapeHtml(a.title)}</div>
            <div class="apt-sub">${a.first_name ? `${Utils.escapeHtml(a.first_name)} ${Utils.escapeHtml(a.last_name)}` : ''} · ${Utils.formatTime(a.time)} · ${a.type}</div>
          </div>
        </div>`;
      }).join('');
    } catch (err) { console.error('Upcoming apts error:', err); }
  }
};
