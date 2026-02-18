// ===========================
// Auth Guard
// ===========================

const Auth = {
  check() {
    const token = localStorage.getItem('crm_token');
    if (!token) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  },

  getUser() {
    try { return JSON.parse(localStorage.getItem('crm_user')); }
    catch { return null; }
  },

  logout() {
    localStorage.removeItem('crm_token');
    localStorage.removeItem('crm_user');
    window.location.href = 'login.html';
  },

  initUI() {
    const user = this.getUser();
    if (!user) return;
    document.getElementById('userName').textContent = user.full_name;
    document.getElementById('userRole').textContent = user.role;
    document.getElementById('userAvatar').textContent = Utils.initials(
      user.full_name.split(' ')[0], user.full_name.split(' ')[1]
    );
  }
};
