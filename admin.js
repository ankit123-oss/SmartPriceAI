// ============================
// SMARTPRICE AI — ADMIN.JS
// ============================

requireAdmin();

let allUsers = [];
let deleteUserId = null;
const sections = ['overview', 'users', 'products', 'messages'];

window.addEventListener('DOMContentLoaded', async () => {
  loadUserInfo();
  await loadStats();
  await loadAllUsers();
  await loadAllProducts();
  await loadMessages();
});

// ============================
// SHOW/HIDE SECTIONS
// ============================
function showSection(name) {
  sections.forEach(s => {
    const el = document.getElementById(`section-${s}`);
    const nav = document.getElementById(`nav-${s}`);
    if (el) el.style.display = s === name ? 'block' : 'none';
    if (nav) {
      nav.classList.toggle('active', s === name);
    }
  });
}

// ============================
// LOAD STATS
// ============================
async function loadStats() {
  try {
    const data = await fetchWithAuth('/admin/stats');
    if (!data || !data.success) return;

    const s = data.data;

    // Stat cards
    setText('stat-totalUsers', s.totalUsers);
    setText('stat-totalProducts', s.totalProducts);
    setText('stat-paidUsers', (s.subscriptions.pro + s.subscriptions.business));
    setText('stat-revenue', formatCurrency(s.estimatedRevenue));

    // Badge counts in sidebar
    setText('userCount', s.totalUsers);
    setText('productCount', s.totalProducts);

    // Subscription bars
    setText('sub-free', s.subscriptions.free);
    setText('sub-pro', s.subscriptions.pro);
    setText('sub-business', s.subscriptions.business);

    const total = s.totalUsers || 1;
    setTimeout(() => {
      setBar('bar-free', (s.subscriptions.free / total) * 100);
      setBar('bar-pro', (s.subscriptions.pro / total) * 100);
      setBar('bar-business', (s.subscriptions.business / total) * 100);
    }, 300);

    // Recent users table
    renderRecentUsers(s.recentUsers || []);

    // Recent products table
    renderRecentProducts(s.recentProducts || []);

  } catch (err) {
    console.error('Stats error:', err);
    showAlert('alertBox', 'Failed to load stats', 'error');
  }
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function setBar(id, percent) {
  const el = document.getElementById(id);
  if (el) el.style.width = Math.min(percent, 100) + '%';
}

// ============================
// RECENT USERS TABLE
// ============================
function renderRecentUsers(users) {
  const container = document.getElementById('recentUsersTable');
  if (!container) return;

  if (users.length === 0) {
    container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--gray);">No users yet</div>';
    return;
  }

  let html = `<div style="overflow-x:auto;"><table>
    <thead><tr>
      <th>Name</th><th>Shop</th><th>Email</th>
      <th>Shop Type</th><th>Plan</th><th>Joined</th>
    </tr></thead><tbody>`;

  users.forEach(u => {
    const planColor = { Free: 'primary', Pro: 'success', Business: 'warning' };
    html += `<tr>
      <td style="font-weight:600;color:var(--dark);">${u.fullName}</td>
      <td style="color:var(--dark-3);">${u.shopName}</td>
      <td style="color:var(--gray);font-size:0.85rem;">${u.email}</td>
      <td><span class="badge badge-primary">${u.shopType}</span></td>
      <td><span class="badge badge-${planColor[u.subscriptionPlan] || 'primary'}">${u.subscriptionPlan}</span></td>
      <td style="color:var(--gray);font-size:0.85rem;">${formatDate(u.createdAt)}</td>
    </tr>`;
  });

  html += '</tbody></table></div>';
  container.innerHTML = html;
}

// ============================
// RECENT PRODUCTS TABLE
// ============================
function renderRecentProducts(products) {
  const container = document.getElementById('recentProductsTable');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--gray);">No products yet</div>';
    return;
  }

  let html = `<div style="overflow-x:auto;"><table>
    <thead><tr>
      <th>Product</th><th>Shop Owner</th>
      <th>Cost</th><th>Suggested</th>
      <th>Profit</th><th>Demand</th><th>Date</th>
    </tr></thead><tbody>`;

  products.forEach(p => {
    const demandColor = { High: 'danger', Medium: 'warning', Low: 'primary' };
    html += `<tr>
      <td style="font-weight:600;color:var(--dark);">${p.productName}</td>
      <td style="color:var(--dark-3);">${p.userId?.fullName || 'N/A'}<br/>
        <span style="font-size:0.75rem;color:var(--gray);">${p.userId?.shopName || ''}</span>
      </td>
      <td>${formatCurrency(p.costPrice)}</td>
      <td style="font-weight:700;color:var(--secondary);">${formatCurrency(p.suggestedPrice)}</td>
      <td style="color:var(--secondary);font-weight:600;">${formatCurrency(p.profitAmount)}</td>
      <td><span class="badge badge-${demandColor[p.demandLevel]}">${p.demandLevel}</span></td>
      <td style="color:var(--gray);font-size:0.8rem;">${formatDate(p.createdAt)}</td>
    </tr>`;
  });

  html += '</tbody></table></div>';
  container.innerHTML = html;
}

// ============================
// LOAD ALL USERS
// ============================
async function loadAllUsers() {
  try {
    const data = await fetchWithAuth('/admin/users');
    if (!data || !data.success) return;

    allUsers = data.data;
    renderAllUsers(allUsers);

  } catch (err) {
    console.error('Users error:', err);
  }
}

function renderAllUsers(users) {
  const container = document.getElementById('allUsersTable');
  const countEl = document.getElementById('usersTableCount');
  if (!container) return;
  if (countEl) countEl.textContent = `${users.length} users`;

  if (users.length === 0) {
    container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--gray);">No users found</div>';
    return;
  }

  const planColor = { Free: 'primary', Pro: 'success', Business: 'warning' };

  let html = `<div style="overflow-x:auto;"><table>
    <thead><tr>
      <th>#</th><th>Full Name</th><th>Shop Name</th>
      <th>Email</th><th>Mobile</th><th>Shop Type</th>
      <th>Plan</th><th>Role</th><th>Joined</th><th>Action</th>
    </tr></thead><tbody>`;

  users.forEach((u, i) => {
    html += `<tr>
      <td style="color:var(--gray-light);font-size:0.8rem;">${i + 1}</td>
      <td style="font-weight:600;color:var(--dark);">${u.fullName}</td>
      <td style="color:var(--dark-3);">${u.shopName}</td>
      <td style="color:var(--gray);font-size:0.85rem;">${u.email}</td>
      <td style="color:var(--gray);font-size:0.85rem;">${u.mobile}</td>
      <td><span class="badge badge-primary">${u.shopType}</span></td>
      <td><span class="badge badge-${planColor[u.subscriptionPlan] || 'primary'}">${u.subscriptionPlan}</span></td>
      <td>
        <span class="badge ${u.role === 'admin' ? 'badge-danger' : 'badge-success'}">
          ${u.role}
        </span>
      </td>
      <td style="color:var(--gray);font-size:0.8rem;">${formatDate(u.createdAt)}</td>
      <td>
        ${u.role !== 'admin' ? `
          <button onclick="openDeleteUserModal('${u._id}')" class="btn btn-sm btn-danger">
            <i class="fas fa-trash"></i>
          </button>` : '<span style="color:var(--gray-light);font-size:0.8rem;">Protected</span>'
        }
      </td>
    </tr>`;
  });

  html += '</tbody></table></div>';
  container.innerHTML = html;
}

// ============================
// FILTER USERS
// ============================
function filterUsers() {
  const search = document.getElementById('userSearchInput')?.value.toLowerCase() || '';
  const filtered = allUsers.filter(u =>
    u.fullName.toLowerCase().includes(search) ||
    u.email.toLowerCase().includes(search) ||
    u.shopName.toLowerCase().includes(search)
  );
  renderAllUsers(filtered);
}

// ============================
// LOAD ALL PRODUCTS
// ============================
async function loadAllProducts() {
  try {
    const data = await fetchWithAuth('/admin/products');
    if (!data || !data.success) return;

    const container = document.getElementById('allProductsTable');
    const countEl = document.getElementById('productsTableCount');
    if (!container) return;

    const products = data.data;
    if (countEl) countEl.textContent = `${products.length} products`;

    if (products.length === 0) {
      container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--gray);">No products found</div>';
      return;
    }

    const demandColor = { High: 'danger', Medium: 'warning', Low: 'primary' };

    let html = `<div style="overflow-x:auto;"><table>
      <thead><tr>
        <th>#</th><th>Product</th><th>Category</th>
        <th>Shop Owner</th><th>Cost</th>
        <th>Suggested</th><th>Profit</th>
        <th>Margin</th><th>Demand</th><th>Date</th>
      </tr></thead><tbody>`;

    products.forEach((p, i) => {
      html += `<tr>
        <td style="color:var(--gray-light);font-size:0.8rem;">${i + 1}</td>
        <td style="font-weight:600;color:var(--dark);">${p.productName}</td>
        <td><span class="badge badge-primary">${p.category}</span></td>
        <td>
          <div style="font-size:0.85rem;font-weight:600;color:var(--dark);">${p.userId?.fullName || 'N/A'}</div>
          <div style="font-size:0.75rem;color:var(--gray);">${p.userId?.shopName || ''}</div>
        </td>
        <td>${formatCurrency(p.costPrice)}</td>
        <td style="font-weight:700;color:var(--secondary);">${formatCurrency(p.suggestedPrice)}</td>
        <td style="color:var(--secondary);font-weight:600;">${formatCurrency(p.profitAmount)}</td>
        <td><span class="badge badge-success">${p.profitMargin}%</span></td>
        <td><span class="badge badge-${demandColor[p.demandLevel]}">${p.demandLevel}</span></td>
        <td style="color:var(--gray);font-size:0.8rem;">${formatDate(p.createdAt)}</td>
      </tr>`;
    });

    html += '</tbody></table></div>';
    container.innerHTML = html;

  } catch (err) {
    console.error('Products error:', err);
  }
}

// ============================
// LOAD MESSAGES
// ============================
async function loadMessages() {
  try {
    const data = await fetchWithAuth('/contact');
    const container = document.getElementById('messagesContainer');
    if (!container) return;

    if (!data || !data.success || data.data.length === 0) {
      container.innerHTML = `
        <div style="padding:60px;text-align:center;color:var(--gray);">
          <div style="font-size:3rem;margin-bottom:16px;">📭</div>
          <h4 style="color:var(--gray-light);">No messages yet</h4>
          <p>Contact form submissions will appear here</p>
        </div>`;
      return;
    }

    let html = '<div style="display:flex;flex-direction:column;gap:16px;padding:8px;">';

    data.data.forEach(msg => {
      html += `
        <div class="card" style="padding:24px;">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:44px;height:44px;background:var(--primary-light);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.1rem;font-weight:700;color:var(--primary);">
                ${msg.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style="font-weight:700;color:var(--dark);">${msg.name}</div>
                <div style="font-size:0.85rem;color:var(--gray);">${msg.email}</div>
              </div>
            </div>
            <div style="font-size:0.8rem;color:var(--gray-light);">${formatDate(msg.createdAt)}</div>
          </div>
          <p style="font-size:0.9rem;color:var(--dark-3);background:var(--bg);padding:14px;border-radius:8px;margin:0;line-height:1.6;">
            ${msg.message}
          </p>
        </div>`;
    });

    html += '</div>';
    container.innerHTML = html;

  } catch (err) {
    console.error('Messages error:', err);
  }
}

// ============================
// DELETE USER
// ============================
function openDeleteUserModal(id) {
  deleteUserId = id;
  const modal = document.getElementById('deleteUserModal');
  if (modal) modal.style.display = 'flex';
}

function closeDeleteUserModal() {
  deleteUserId = null;
  const modal = document.getElementById('deleteUserModal');
  if (modal) modal.style.display = 'none';
}

async function confirmDeleteUser() {
  if (!deleteUserId) return;

  const btn = document.getElementById('confirmDeleteUserBtn');
  btn.disabled = true;
  btn.textContent = 'Deleting...';

  try {
    const data = await fetchWithAuth(`/admin/users/${deleteUserId}`, {
      method: 'DELETE'
    });

    if (data && data.success) {
      closeDeleteUserModal();
      showAlert('alertBox', '✅ User deleted successfully!', 'success');
      await loadStats();
      await loadAllUsers();
    } else {
      showAlert('alertBox', data?.message || 'Failed to delete user', 'error');
    }
  } catch (err) {
    showAlert('alertBox', 'Server error while deleting user', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Delete User';
  }
}