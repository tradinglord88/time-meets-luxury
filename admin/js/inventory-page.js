// ===========================
// Inventory Management Page
// ===========================

const InventoryPage = {
  viewMode: 'grid',
  brands: [],

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="page-header">
        <div>
          <h2>Inventory</h2>
          <p>Manage your watch collection</p>
        </div>
        <button class="btn btn-primary" onclick="InventoryPage.showAddModal()">+ Add Watch</button>
      </div>
      <div class="filter-bar">
        <div class="search-bar">
          <input type="text" placeholder="Search watches..." id="watchSearch" oninput="InventoryPage.debouncedSearch()">
        </div>
        <select id="watchBrandFilter" onchange="InventoryPage.loadWatches()">
          <option value="">All Brands</option>
        </select>
        <select id="watchStatusFilter" onchange="InventoryPage.loadWatches()">
          <option value="">All Status</option>
          <option value="In Stock">In Stock</option>
          <option value="Sold">Sold</option>
          <option value="On Consignment">On Consignment</option>
          <option value="In Service">In Service</option>
          <option value="Reserved">Reserved</option>
        </select>
        <select id="watchConditionFilter" onchange="InventoryPage.loadWatches()">
          <option value="">All Conditions</option>
          <option value="New">New</option>
          <option value="Excellent">Excellent</option>
          <option value="Very Good">Very Good</option>
          <option value="Good">Good</option>
          <option value="Fair">Fair</option>
        </select>
        <div class="view-toggle">
          <button class="btn-icon active" id="gridViewBtn" onclick="InventoryPage.setView('grid')">▦</button>
          <button class="btn-icon" id="listViewBtn" onclick="InventoryPage.setView('list')">☰</button>
        </div>
      </div>
      <div id="watchContainer"><div class="spinner"></div></div>
    `;
    this.debouncedSearch = Utils.debounce(() => this.loadWatches(), 300);
    await this.loadWatches();
  },

  setView(mode) {
    this.viewMode = mode;
    document.getElementById('gridViewBtn').classList.toggle('active', mode === 'grid');
    document.getElementById('listViewBtn').classList.toggle('active', mode === 'list');
    this.loadWatches();
  },

  async loadWatches() {
    const params = Utils.buildQueryString({
      search: document.getElementById('watchSearch')?.value,
      brand: document.getElementById('watchBrandFilter')?.value,
      status: document.getElementById('watchStatusFilter')?.value,
      condition: document.getElementById('watchConditionFilter')?.value,
    });
    try {
      const { watches, total, brands } = await API.getWatches(params);

      // Populate brands filter
      if (brands && brands.length) {
        const brandSelect = document.getElementById('watchBrandFilter');
        const currentVal = brandSelect.value;
        brandSelect.innerHTML = '<option value="">All Brands</option>' +
          brands.map(b => `<option value="${b}" ${b === currentVal ? 'selected' : ''}>${b}</option>`).join('');
      }

      const el = document.getElementById('watchContainer');
      if (!watches.length) {
        el.innerHTML = '<div class="card"><div class="empty-state"><div class="icon">⌚</div><p>No watches found</p></div></div>';
        return;
      }

      if (this.viewMode === 'grid') {
        el.innerHTML = `<div class="watch-grid">${watches.map(w => `
          <div class="watch-card" onclick="InventoryPage.showDetail(${w.id})">
            <div class="watch-card-image">
              ${w.photo_url ? `<img src="${w.photo_url}" alt="${Utils.escapeHtml(w.model)}">` : '⌚'}
            </div>
            <div class="watch-card-body">
              <div class="watch-card-brand">${Utils.escapeHtml(w.brand)}</div>
              <div class="watch-card-model">${Utils.escapeHtml(w.model)}</div>
              <div class="watch-card-ref">${Utils.escapeHtml(w.reference_number || '')} · ${w.year || ''} · ${w.condition}</div>
              <div class="watch-card-footer">
                <div class="watch-card-price">${Utils.formatCurrency(w.selling_price)}</div>
                <div class="watch-card-status">${Utils.statusBadge(w.status)}</div>
              </div>
            </div>
          </div>
        `).join('')}</div>`;
      } else {
        el.innerHTML = `<div class="card">${watches.map(w => `
          <div class="watch-list-item" onclick="InventoryPage.showDetail(${w.id})">
            <div class="watch-list-thumb">
              ${w.photo_url ? `<img src="${w.photo_url}" alt="${Utils.escapeHtml(w.model)}">` : '⌚'}
            </div>
            <div class="watch-list-info">
              <div class="watch-list-brand">${Utils.escapeHtml(w.brand)}</div>
              <div class="watch-list-model">${Utils.escapeHtml(w.model)}</div>
              <div class="watch-list-meta">${Utils.escapeHtml(w.reference_number || '')} · ${w.year || ''} · ${w.condition} · ${Utils.statusBadge(w.status)}</div>
            </div>
            <div class="watch-list-price">${Utils.formatCurrency(w.selling_price)}</div>
          </div>
        `).join('')}</div>`;
      }
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async showDetail(id) {
    try {
      const w = await API.getWatch(id);
      Utils.showModal(`
        <div class="modal-header">
          <h3>${Utils.escapeHtml(w.brand)} ${Utils.escapeHtml(w.model)}</h3>
          <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
        </div>
        <div class="modal-body">
          ${w.photo_url ? `<div style="margin-bottom:16px;border-radius:8px;overflow:hidden"><img src="${w.photo_url}" alt="${Utils.escapeHtml(w.model)}" style="width:100%;max-height:250px;object-fit:cover"></div>` : ''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:0.85rem">
            <div><span class="text-gray">Brand:</span> ${Utils.escapeHtml(w.brand)}</div>
            <div><span class="text-gray">Model:</span> ${Utils.escapeHtml(w.model)}</div>
            <div><span class="text-gray">Reference:</span> ${Utils.escapeHtml(w.reference_number || '—')}</div>
            <div><span class="text-gray">Serial:</span> ${Utils.escapeHtml(w.serial_number || '—')}</div>
            <div><span class="text-gray">Year:</span> ${w.year || '—'}</div>
            <div><span class="text-gray">Condition:</span> ${w.condition}</div>
            <div><span class="text-gray">Status:</span> ${Utils.statusBadge(w.status)}</div>
            <div><span class="text-gray">Box/Papers:</span> ${w.box_papers}</div>
            <div><span class="text-gray">Dial:</span> ${Utils.escapeHtml(w.dial_color || '—')}</div>
            <div><span class="text-gray">Case:</span> ${Utils.escapeHtml(w.case_material || '—')} ${Utils.escapeHtml(w.case_size || '')}</div>
            <div><span class="text-gray">Movement:</span> ${Utils.escapeHtml(w.movement || '—')}</div>
            <div><span class="text-gray">Bracelet:</span> ${Utils.escapeHtml(w.bracelet || '—')}</div>
            <div><span class="text-gray">Cost Price:</span> ${w.cost_price ? Utils.formatCurrency(w.cost_price) : '—'}</div>
            <div><span class="text-gray">Selling Price:</span> <strong class="text-gold">${Utils.formatCurrency(w.selling_price)}</strong></div>
          </div>
          ${w.description ? `<div class="mt-2"><span class="text-gray">Description:</span><br>${Utils.escapeHtml(w.description)}</div>` : ''}
          ${w.transactions?.length ? `
            <div class="mt-3">
              <h4 style="font-size:0.9rem;margin-bottom:8px">Transaction History</h4>
              <table><thead><tr><th>Date</th><th>Type</th><th>Client</th><th>Amount</th></tr></thead><tbody>
                ${w.transactions.map(t => `<tr>
                  <td>${Utils.formatDate(t.created_at)}</td>
                  <td>${t.type}</td>
                  <td>${t.first_name ? `${Utils.escapeHtml(t.first_name)} ${Utils.escapeHtml(t.last_name)}` : '—'}</td>
                  <td>${Utils.formatCurrency(t.amount)}</td>
                </tr>`).join('')}
              </tbody></table>
            </div>` : ''}
        </div>
        <div class="modal-footer">
          <button class="btn btn-danger btn-sm" onclick="InventoryPage.confirmDelete(${w.id})">Delete</button>
          <button class="btn btn-outline btn-sm" onclick="InventoryPage.showEditModal(${w.id})">Edit</button>
          <button class="btn btn-secondary btn-sm" onclick="InventoryPage.showPhotoUpload(${w.id})">Upload Photo</button>
        </div>
      `);
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  showAddModal() {
    this._showFormModal('Add Watch', {});
  },

  async showEditModal(id) {
    Utils.closeModal();
    const w = await API.getWatch(id);
    this._showFormModal('Edit Watch', w);
  },

  _showFormModal(title, w) {
    const brands = ['Rolex','Patek Philippe','Audemars Piguet','Omega','Cartier','IWC','Jaeger-LeCoultre','Tag Heuer','Breitling','Vacheron Constantin','Hublot','Panerai','Tudor','Other'];
    Utils.showModal(`
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <form id="watchForm">
          <div class="form-row">
            <div class="form-group"><label>Brand *</label>
              <select class="form-control" name="brand" required>
                <option value="">Select brand...</option>
                ${brands.map(b => `<option value="${b}" ${w.brand === b ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Model *</label><input class="form-control" name="model" value="${Utils.escapeHtml(w.model || '')}" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Reference Number</label><input class="form-control" name="reference_number" value="${Utils.escapeHtml(w.reference_number || '')}"></div>
            <div class="form-group"><label>Serial Number</label><input class="form-control" name="serial_number" value="${Utils.escapeHtml(w.serial_number || '')}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Year</label><input class="form-control" name="year" type="number" value="${w.year || ''}"></div>
            <div class="form-group"><label>Condition</label>
              <select class="form-control" name="condition">
                ${['New','Excellent','Very Good','Good','Fair'].map(c => `<option value="${c}" ${w.condition === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Status</label>
              <select class="form-control" name="status">
                ${['In Stock','Sold','On Consignment','In Service','Reserved'].map(s => `<option value="${s}" ${w.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Box/Papers</label>
              <select class="form-control" name="box_papers">
                ${['Full Set','Box Only','Papers Only','None'].map(b => `<option value="${b}" ${w.box_papers === b ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Cost Price</label><input class="form-control" name="cost_price" type="number" step="0.01" value="${w.cost_price || ''}"></div>
            <div class="form-group"><label>Selling Price *</label><input class="form-control" name="selling_price" type="number" step="0.01" value="${w.selling_price || ''}" required></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Dial Color</label><input class="form-control" name="dial_color" value="${Utils.escapeHtml(w.dial_color || '')}"></div>
            <div class="form-group"><label>Case Material</label><input class="form-control" name="case_material" value="${Utils.escapeHtml(w.case_material || '')}"></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label>Case Size</label><input class="form-control" name="case_size" value="${Utils.escapeHtml(w.case_size || '')}"></div>
            <div class="form-group"><label>Movement</label><input class="form-control" name="movement" value="${Utils.escapeHtml(w.movement || '')}"></div>
          </div>
          <div class="form-group"><label>Bracelet</label><input class="form-control" name="bracelet" value="${Utils.escapeHtml(w.bracelet || '')}"></div>
          <div class="form-group"><label>Description</label><textarea class="form-control" name="description">${Utils.escapeHtml(w.description || '')}</textarea></div>
          <input type="hidden" name="id" value="${w.id || ''}">
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="InventoryPage.saveWatch()">Save Watch</button>
      </div>
    `);
  },

  async saveWatch() {
    const form = document.getElementById('watchForm');
    const data = Object.fromEntries(new FormData(form));
    const id = data.id; delete data.id;
    // Convert numeric fields
    if (data.year) data.year = parseInt(data.year);
    if (data.cost_price) data.cost_price = parseFloat(data.cost_price);
    if (data.selling_price) data.selling_price = parseFloat(data.selling_price);
    try {
      if (id) { await API.updateWatch(id, data); Utils.toast('Watch updated'); }
      else { await API.createWatch(data); Utils.toast('Watch added'); }
      Utils.closeModal();
      this.loadWatches();
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  showPhotoUpload(id) {
    Utils.closeModal();
    Utils.showModal(`
      <div class="modal-header">
        <h3>Upload Photo</h3>
        <button class="modal-close" onclick="Utils.closeModal()">&times;</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Select image (JPEG, PNG, WebP - max 5MB)</label>
          <input type="file" id="photoInput" accept="image/*" class="form-control" style="padding:8px">
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="Utils.closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="InventoryPage.uploadPhoto(${id})">Upload</button>
      </div>
    `);
  },

  async uploadPhoto(id) {
    const input = document.getElementById('photoInput');
    if (!input.files[0]) { Utils.toast('Please select a file', 'error'); return; }
    const fd = new FormData();
    fd.append('photo', input.files[0]);
    try {
      await API.uploadPhoto(id, fd);
      Utils.closeModal();
      Utils.toast('Photo uploaded');
      this.loadWatches();
    } catch (err) { Utils.toast(err.message, 'error'); }
  },

  async confirmDelete(id) {
    if (!confirm('Delete this watch? This cannot be undone.')) return;
    try {
      await API.deleteWatch(id);
      Utils.closeModal();
      Utils.toast('Watch deleted');
      this.loadWatches();
    } catch (err) { Utils.toast(err.message, 'error'); }
  }
};
