// ============================
// SMARTPRICE AI — AUTH.JS
// ============================

const API = 'http://localhost:5000/api';

// Get token from localStorage
function getToken() {
  return localStorage.getItem('token');
}

// Get user from localStorage
function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

// Check if user is logged in
function isLoggedIn() {
  return !!getToken();
}

// Protect dashboard pages
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
  }
}

// Protect admin pages
function requireAdmin() {
  const user = getUser();
  if (!isLoggedIn() || !user || user.role !== 'admin') {
    window.location.href = 'login.html';
  }
}

// Logout user
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

// Auth headers for API calls
function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  };
}

// Fetch with auth
async function fetchWithAuth(url, options = {}) {
  const res = await fetch(`${API}${url}`, {
    ...options,
    headers: authHeaders()
  });
  if (res.status === 401) {
    logout();
    return null;
  }
  return res.json();
}

// Format currency
function formatCurrency(amount) {
  return '₹' + parseFloat(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Format date
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Show alert
function showAlert(id, message, type) {
  const box = document.getElementById(id);
  if (!box) return;
  box.className = `alert alert-${type} show`;
  box.innerHTML = `<i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i> ${message}`;
  setTimeout(() => box.classList.remove('show'), 5000);
}

// Set active sidebar link
function setActiveSidebar() {
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.sidebar-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    }
  });
}

// Load user info into navbar
function loadUserInfo() {
  const user = getUser();
  if (!user) return;
  const nameEl = document.getElementById('userName');
  const shopEl = document.getElementById('shopName');
  const planEl = document.getElementById('userPlan');
  const avatarEl = document.getElementById('userAvatar');
  if (nameEl) nameEl.textContent = user.fullName;
  if (shopEl) shopEl.textContent = user.shopName;
  if (planEl) planEl.textContent = user.subscriptionPlan || 'Free';
  if (avatarEl) avatarEl.textContent = user.fullName?.charAt(0).toUpperCase();
}

// Sidebar toggle for mobile
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) sidebar.classList.toggle('open');
}