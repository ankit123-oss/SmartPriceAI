// ============================
// SMARTPRICE AI — PRICING.JS
// ============================

requireAuth();

window.addEventListener('DOMContentLoaded', async () => {
  loadUserInfo();
  setActiveSidebar();

  // Check if viewing a specific product
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  if (productId) {
    await loadProductDetail(productId);
  }
});

// ============================
// CALCULATE PRICE (Quick Tool)
// ============================
async function calculatePrice() {
  const costPrice = document.getElementById('costPrice')?.value;
  const extraExpense = document.getElementById('extraExpense')?.value || 0;
  const desiredProfit = document.getElementById('desiredProfit')?.value;
  const demandLevel = document.getElementById('demandLevel')?.value;
  const competitorPrice = document.getElementById('competitorPrice')?.value;
  const quantity = document.getElementById('quantity')?.value || 0;

  if (!costPrice || !desiredProfit || !demandLevel || !competitorPrice) {
    return showAlert('alertBox', 'Please fill all required fields', 'error');
  }

  const btn = document.getElementById('calcBtn');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> Calculating...';

  try {
    const data = await fetchWithAuth('/pricing/calculate', {
      method: 'POST',
      body: JSON.stringify({
        costPrice: parseFloat(costPrice),
        extraExpense: parseFloat(extraExpense),
        desiredProfit: parseFloat(desiredProfit),
        demandLevel,
        competitorPrice: parseFloat(competitorPrice),
        quantity: parseInt(quantity)
      })
    });

    if (data && data.success) {
      displayCalcResult(data.data);
    } else {
      showAlert('alertBox', data?.message || 'Calculation failed', 'error');
    }
  } catch (err) {
    showAlert('alertBox', 'Server error. Please try again.', 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fas fa-calculator"></i> Calculate Price';
  }
}

// ============================
// DISPLAY CALCULATED RESULT
// ============================
function displayCalcResult(result) {
  document.getElementById('defaultPanel').style.display = 'none';
  document.getElementById('calcResult').style.display = 'block';

  document.getElementById('mainPrice').textContent = formatCurrency(result.suggestedPrice);
  document.getElementById('res-profit').textContent = formatCurrency(result.profitAmount);
  document.getElementById('res-margin').textContent = result.profitMargin + '%';
  document.getElementById('res-discount').textContent = formatCurrency(result.discountPrice);
  document.getElementById('res-minprice').textContent = formatCurrency(result.minimumSafePrice);
  document.getElementById('res-totalcost').textContent = formatCurrency(result.totalCost);
  document.getElementById('res-competitor').textContent = result.competitorComparison;
  document.getElementById('res-suggestion').textContent = result.businessSuggestion;
}

// ============================
// RESET CALCULATOR
// ============================
function resetCalculator() {
  const fields = ['costPrice', 'extraExpense', 'desiredProfit', 'demandLevel', 'competitorPrice', 'quantity'];
  fields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('defaultPanel').style.display = 'flex';
  document.getElementById('calcResult').style.display = 'none';
}

// ============================
// LOAD PRODUCT DETAIL
// ============================
async function loadProductDetail(id) {
  try {
    const data = await fetchWithAuth(`/products/${id}`);
    if (!data || !data.success) return;

    const p = data.data;
    const section = document.getElementById('productDetailSection');
    const content = document.getElementById('productDetailContent');
    if (!section || !content) return;

    section.style.display = 'block';

    const demandColor = { High: 'danger', Medium: 'warning', Low: 'primary' };

    content.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:24px;">
        <div>
          <h3 style="margin-bottom:4px;">${p.productName}</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-primary">${p.category}</span>
            <span class="badge badge-${demandColor[p.demandLevel]}">${p.demandLevel} Demand</span>
            <span style="font-size:0.8rem;color:var(--gray);">Added ${formatDate(p.createdAt)}</span>
          </div>
        </div>
        <div style="display:flex;gap:10px;">
          <a href="product.html" class="btn btn-outline btn-sm">
            <i class="fas fa-arrow-left"></i> Back to Products
          </a>
          <a href="add-product.html" class="btn btn-primary btn-sm">
            <i class="fas fa-plus"></i> Add New
          </a>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:20px;">
        <div class="result-card blue" style="padding:20px;text-align:center;">
          <div class="result-label">Suggested Price</div>
          <div class="result-value">${formatCurrency(p.suggestedPrice)}</div>
          <div class="result-sub">Optimal selling price</div>
        </div>
        <div class="result-card green" style="padding:20px;text-align:center;">
          <div class="result-label">Profit Amount</div>
          <div class="result-value">${formatCurrency(p.profitAmount)}</div>
          <div class="result-sub">Per unit profit</div>
        </div>
        <div class="result-card purple" style="padding:20px;text-align:center;">
          <div class="result-label">Profit Margin</div>
          <div class="result-value">${p.profitMargin}%</div>
          <div class="result-sub">Margin percentage</div>
        </div>
        <div class="result-card orange" style="padding:20px;text-align:center;">
          <div class="result-label">Discount Price</div>
          <div class="result-value">${formatCurrency(p.discountPrice)}</div>
          <div class="result-sub">10% off price</div>
        </div>
        <div class="result-card red" style="padding:20px;text-align:center;">
          <div class="result-label">Min Safe Price</div>
          <div class="result-value">${formatCurrency(p.minimumSafePrice)}</div>
          <div class="result-sub">Never go below</div>
        </div>
        <div class="card" style="padding:20px;text-align:center;">
          <div style="font-size:0.75rem;font-weight:700;color:var(--gray);text-transform:uppercase;margin-bottom:8px;">Input Data</div>
          <div style="font-size:0.85rem;color:var(--dark-3);line-height:2;">
            Cost: ${formatCurrency(p.costPrice)}<br/>
            Qty: ${p.quantity} units<br/>
            Competitor: ${formatCurrency(p.competitorPrice)}<br/>
            Extra Exp: ${formatCurrency(p.extraExpense)}
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div class="card" style="padding:20px;border-left:4px solid var(--primary);">
          <div style="font-size:0.75rem;font-weight:700;color:var(--gray);text-transform:uppercase;margin-bottom:10px;">🏪 Competitor Analysis</div>
          <p style="font-size:0.9rem;color:var(--dark-3);margin:0;">${p.competitorComparison}</p>
        </div>
        <div class="card" style="padding:20px;border-left:4px solid var(--secondary);">
          <div style="font-size:0.75rem;font-weight:700;color:var(--gray);text-transform:uppercase;margin-bottom:10px;">💡 Business Suggestion</div>
          <p style="font-size:0.9rem;color:var(--dark-3);margin:0;">${p.businessSuggestion}</p>
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Error loading product detail:', err);
  }
}