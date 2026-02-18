// ===========================
// CRM App - Main Router
// ===========================

const App = {
  pages: {
    dashboard: { title: 'Dashboard', module: DashboardPage },
    clients: { title: 'Clients', module: ClientsPage },
    inventory: { title: 'Inventory', module: InventoryPage },
    transactions: { title: 'Transactions', module: TransactionsPage },
    calendar: { title: 'Calendar & Appointments', module: CalendarPage },
    contacts: { title: 'Contact Submissions', module: ContactsPage },
  },

  currentPage: null,

  init() {
    if (!Auth.check()) return;
    Auth.initUI();
    this.loadContactBadge();

    // Routing
    window.addEventListener('hashchange', () => this.route());
    document.getElementById('logoutBtn').addEventListener('click', () => Auth.logout());
    document.getElementById('refreshBtn').addEventListener('click', () => this.route());

    // Mobile menu
    const toggle = document.getElementById('menuToggle');
    toggle.addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });
    if (window.innerWidth <= 1024) toggle.style.display = '';

    // Initial route
    this.route();
  },

  route() {
    const hash = (window.location.hash || '#dashboard').replace('#', '').split('/')[0];
    const page = this.pages[hash] || this.pages.dashboard;
    this.currentPage = hash;

    // Update header
    document.getElementById('headerTitle').textContent = page.title;

    // Update sidebar active state
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.page === hash);
    });

    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('open');

    // Render page
    document.getElementById('pageContent').innerHTML = '<div class="spinner"></div>';
    page.module.render();
  },

  async loadContactBadge() {
    try {
      const { submissions } = await API.getContacts('status=New');
      const count = submissions.length;
      const badge = document.getElementById('contactBadge');
      if (count > 0) { badge.textContent = count; badge.style.display = ''; }
      else { badge.style.display = 'none'; }
    } catch (err) { /* ignore */ }
  }
};

// Boot
App.init();
