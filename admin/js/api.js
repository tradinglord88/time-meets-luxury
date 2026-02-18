// ===========================
// API Client
// ===========================

const API = {
  BASE: '/api',

  getToken() {
    return localStorage.getItem('crm_token');
  },

  headers(isJson = true) {
    const h = { 'Authorization': `Bearer ${this.getToken()}` };
    if (isJson) h['Content-Type'] = 'application/json';
    return h;
  },

  async request(method, path, body, isJson = true) {
    const opts = { method, headers: this.headers(isJson) };
    if (body && isJson) opts.body = JSON.stringify(body);
    if (body && !isJson) { opts.body = body; delete opts.headers['Content-Type']; }

    const res = await fetch(`${this.BASE}${path}`, opts);
    if (res.status === 401) {
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      window.location.href = 'login.html';
      throw new Error('Session expired');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  },

  get(path) { return this.request('GET', path); },
  post(path, body, isJson = true) { return this.request('POST', path, body, isJson); },
  put(path, body) { return this.request('PUT', path, body); },
  del(path) { return this.request('DELETE', path); },

  // Auth
  login: (u, p) => fetch('/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: u, password: p })
  }).then(r => r.json()),

  me: () => API.get('/auth/me'),

  // Analytics
  analyticsOverview: () => API.get('/analytics/overview'),
  analyticsRevenue: () => API.get('/analytics/revenue'),
  analyticsBrands: () => API.get('/analytics/brands'),
  analyticsPnl: () => API.get('/analytics/pnl'),
  analyticsClients: () => API.get('/analytics/clients'),
  recentTransactions: () => API.get('/analytics/recent-transactions'),
  upcomingAppointments: () => API.get('/analytics/upcoming-appointments'),

  // Clients
  getClients: (params = '') => API.get(`/clients?${params}`),
  getClient: (id) => API.get(`/clients/${id}`),
  createClient: (data) => API.post('/clients', data),
  updateClient: (id, data) => API.put(`/clients/${id}`, data),
  deleteClient: (id) => API.del(`/clients/${id}`),
  addClientNote: (id, data) => API.post(`/clients/${id}/notes`, data),

  // Inventory
  getWatches: (params = '') => API.get(`/inventory?${params}`),
  getWatch: (id) => API.get(`/inventory/${id}`),
  createWatch: (data) => API.post('/inventory', data),
  updateWatch: (id, data) => API.put(`/inventory/${id}`, data),
  deleteWatch: (id) => API.del(`/inventory/${id}`),
  uploadPhoto: (id, formData) => API.post(`/inventory/${id}/photo`, formData, false),

  // Transactions
  getTransactions: (params = '') => API.get(`/transactions?${params}`),
  getTransaction: (id) => API.get(`/transactions/${id}`),
  createTransaction: (data) => API.post('/transactions', data),
  updateTransaction: (id, data) => API.put(`/transactions/${id}`, data),
  deleteTransaction: (id) => API.del(`/transactions/${id}`),

  // Appointments
  getAppointments: (params = '') => API.get(`/appointments?${params}`),
  getCalendar: (month, year) => API.get(`/appointments/calendar?month=${month}&year=${year}`),
  getAppointment: (id) => API.get(`/appointments/${id}`),
  createAppointment: (data) => API.post('/appointments', data),
  updateAppointment: (id, data) => API.put(`/appointments/${id}`, data),
  deleteAppointment: (id) => API.del(`/appointments/${id}`),

  // Contacts
  getContacts: (params = '') => API.get(`/contacts?${params}`),
  updateContact: (id, data) => API.put(`/contacts/${id}`, data),
};
