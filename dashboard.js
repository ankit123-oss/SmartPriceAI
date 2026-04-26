// ============================
// SMARTPRICE AI — DASHBOARD.JS
// ============================

// Protect page
requireAuth();

// Load all dashboard data
window.addEventListener('DOMContentLoaded', async () => {
  loadUserInfo();
  setActiveSidebar();
  await loadDashboardData();
});

async function loadDashboardData() {
  try {
    const user = getUser();

    // Set welcome name
    const welcomeName = document.getElementById('welcomeName');
    if (welcomeName) welcomeName.textContent = user?.fullName?.split(' ')[0] || 'User';

    // Set sidebar info
    const sidebarName = document.getElementById('sidebarName');
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    if (sidebarName) sidebarName.textContent = user?.fullName || 'User';
    if (sidebarAvatar) sidebarAvatar.textContent = user?.fullName?.charAt(0).toUpperCase() || 'U';

    // Set plan
    const planEl = document.getElementById('planName');
    const userPlanEl = document.getElementById('userPlan');
    if (planEl) planEl.textContent = user?.subscriptionPlan || 'Free';
    if (userPlanEl) userPlanEl.textContent = user?.subscriptionPlan || 'Free';

    // Fetch products
    const data = await fetchWithAuth('/products/my-products');
    if (!data || !data.success) return;

    const products = data.data;

    // Total products
    const totalEl = document.getElementById('totalProducts');
    if (totalEl) totalEl.textContent = products.length;

    // Total profit
    const totalProfit = products.reduce((sum, p) => sum + (p.profitAmount * p.quantity || 0), 0);
    const profitEl = document.getElementById('totalProfit');
    if (profitEl) profitEl.textContent = formatCurrency(totalProfit);

    // Avg margin
    const avgMargin = products.length > 0
      ? (products.reduce((sum, p) => sum + (p.profitMargin || 0), 0) / products.length).toFixed(1)
      : 0;
    const marginEl = document.getElementById('avgMargin');
    if (marginEl) marginEl.textContent = avgMargin + '%';

    // Recent products table
    renderProductsTable(products.slice(0, 5));

    // Tips
    renderTips(products);

  } catch (err) {
    console.error('Dashboard error:', err);
    showAlert('alertBox', 'Failed to load dashboard data', 'error');
  }
}

function renderProductsTable(products) {
  const container = document.getElementById('productsTableBody');
  if (!container) return;

  if (products.length === 0) return;

  const demandColor = { High: 'success', Medium: 'warning', Low: 'danger' };

  let html = `
    <div style="overflow-x:auto;">
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product Name</th>
          <th>Category</th>
          <th>Cost Price</th>
          <th>Suggested Price</th>
          <th>Profit</th>
          <th>Margin</th>
          <th>Demand</th>
          <th>Date</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
  `;

  products.forEach((p, i) => {
    html += `
      <tr>
        <td style="color:var(--gray-light);font-size:0.8rem;">${i + 1}</td>
        <td style="font-weight:600;color:var(--dark);">${p.productName}</td>
        <td><span class="badge badge-primary">${p.category}</span></td>
        <td>${formatCurrency(p.costPrice)}</td>
        <td style="font-weight:700;color:var(--secondary);">${formatCurrency(p.suggestedPrice)}</td>
        <td style="color:var(--secondary);font-weight:600;">${formatCurrency(p.profitAmount)}</td>
        <td><span class="badge badge-success">${p.profitMargin}%</span></td>
        <td><span class="badge badge-${demandColor[p.demandLevel] || 'primary'}">${p.demandLevel}</span></td>
        <td style="color:var(--gray);font-size:0.85rem;">${formatDate(p.createdAt)}</td>
        <td>
          <a href="pricing.html?id=${p._id}" class="btn btn-sm btn-outline">
            <i class="fas fa-eye"></i>
          </a>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table></div>`;
  container.innerHTML = html;
}

function renderTips(products) {
  const section = document.getElementById('tipsSection');
  if (!section || products.length === 0) return;

  const highDemand = products.filter(p => p.demandLevel === 'High').length;
  const lowDemand = products.filter(p => p.demandLevel === 'Low').length;
  const lowMargin = products.filter(p => p.profitMargin < 10).length;

  let tips = [];

  if (highDemand > 0) {
    tips.push({ icon: '🔥', color: 'var(--warning)', text: `You have ${highDemand} high-demand product(s). Consider increasing prices slightly to maximize profit.` });
  }
  if (lowDemand > 0) {
    tips.push({ icon: '📦', color: 'var(--primary)', text: `${lowDemand} product(s) have low demand. Try bundle offers or discounts to boost sales.` });
  }
  if (lowMargin > 0) {
    tips.push({ icon: '⚠️', color: 'var(--danger)', text: `${lowMargin} product(s) have profit margin below 10%. Review your pricing or reduce expenses.` });
  }
  if (tips.length === 0) {
    tips.push({ icon: '✅', color: 'var(--secondary)', text: 'Great work! Your products are priced well. Keep monitoring market trends.' });
  }

  let html = `
    <div class="card">
      <div class="card-header">
        <div class="card-title">💡 Smart Business Tips</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
  `;

  tips.forEach(tip => {
    html += `
      <div style="display:flex;align-items:flex-start;gap:12px;padding:14px;background:var(--bg);border-radius:10px;border-left:4px solid ${tip.color};">
        <span style="font-size:1.3rem;">${tip.icon}</span>
        <p style="margin:0;font-size:0.9rem;color:var(--dark-3);">${tip.text}</p>
      </div>
    `;
  });

  html += `</div></div>`;
  section.innerHTML = html;
}