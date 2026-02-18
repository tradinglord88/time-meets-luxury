// ===========================
// Utility Functions
// ===========================

const Utils = {
  formatCurrency(amount) {
    return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount || 0);
  },

  formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr.replace(' ', 'T'));
    return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr.replace(' ', 'T'));
    return d.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  },

  formatTime(timeStr) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hr = parseInt(h);
    return `${hr > 12 ? hr - 12 : hr}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
  },

  timeAgo(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr.replace(' ', 'T'));
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff/86400)}d ago`;
    return Utils.formatDate(dateStr);
  },

  tierBadge(tier) {
    const cls = { Platinum: 'badge-platinum', Gold: 'badge-gold', Silver: 'badge-silver', Standard: 'badge-standard' };
    return `<span class="badge ${cls[tier] || 'badge-standard'}">${tier}</span>`;
  },

  statusBadge(status) {
    const map = {
      'In Stock': 'badge-success', 'Sold': 'badge-danger', 'On Consignment': 'badge-info',
      'In Service': 'badge-warning', 'Reserved': 'badge-purple',
      'Completed': 'badge-success', 'Pending': 'badge-warning', 'Cancelled': 'badge-danger',
      'Scheduled': 'badge-info', 'No Show': 'badge-danger',
      'New': 'badge-info', 'Read': 'badge-warning', 'Responded': 'badge-success', 'Archived': 'badge-standard'
    };
    return `<span class="badge ${map[status] || 'badge-standard'}">${status}</span>`;
  },

  txnTypeIcon(type) {
    const map = { Sale: 'sale', Purchase: 'purchase', Trade: 'trade', Consignment: 'consignment' };
    const icons = { Sale: '↑', Purchase: '↓', Trade: '⇄', Consignment: '◎' };
    return `<div class="txn-type-icon ${map[type] || 'sale'}">${icons[type] || '•'}</div>`;
  },

  noteTypeIcon(type) {
    const icons = { call: '📞', email: '✉️', meeting: '🤝', note: '📝' };
    return `<div class="note-type-icon ${type}">${icons[type] || '📝'}</div>`;
  },

  initials(firstName, lastName) {
    return `${(firstName || '')[0] || ''}${(lastName || '')[0] || ''}`.toUpperCase();
  },

  escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  debounce(fn, ms = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), ms);
    };
  },

  getMonthName(month) {
    return ['January','February','March','April','May','June','July','August','September','October','November','December'][month];
  },

  toast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    toast.innerHTML = `<span>${icons[type] || ''}</span> ${Utils.escapeHtml(message)}`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
  },

  showModal(html) {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalContent').innerHTML = html;
    overlay.classList.add('active');
  },

  closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
  },

  buildQueryString(params) {
    return Object.entries(params).filter(([,v]) => v).map(([k,v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  }
};

// Close modal on overlay click
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) Utils.closeModal();
});
