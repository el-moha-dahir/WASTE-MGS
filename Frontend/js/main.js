/* ============================================
   CleanWaste App — main.js
   All frontend logic in one readable file
   ============================================ */

const API = 'http://127.0.0.1:5000';

/* ── Utility helpers ── */

/** Show an alert box with a message */
function showAlert(el, message, type = 'error') {
  el.textContent = message;
  el.className = `alert alert-${type} show`;
}

/** Hide an alert box */
function hideAlert(el) {
  el.className = 'alert';
}

/** Set button to loading state */
function setLoading(btn, loading) {
  if (loading) {
    btn.dataset.original = btn.innerHTML;
    btn.innerHTML = '<span class="spinner"></span>';
    btn.disabled = true;
  } else {
    btn.innerHTML = btn.dataset.original || btn.innerHTML;
    btn.disabled = false;
  }
}

/** Build a status badge HTML */
function badgeHTML(status) {
  const cls = status === 'Resolved' ? 'badge-resolved' : 'badge-pending';
  const icon = status === 'Resolved' ? '✓' : '⏳';
  return `<span class="badge ${cls}">${icon} ${status}</span>`;
}

/** Format a date string nicely */
function formatDate(str) {
  return str; // already formatted by backend
}

/* ─────────────────────────────────────────────
   PAGE: signup.html / login.html (combined)
   ───────────────────────────────────────────── */

function initAuthPage() {
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const signupSec = document.getElementById('signup-section');
  const loginSec  = document.getElementById('login-section');
  const alert     = document.getElementById('auth-alert');

  if (!tabBtns.length) return;

  /* Tab switching */
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      signupSec.hidden = tab !== 'signup';
      loginSec.hidden  = tab !== 'login';
      hideAlert(alert);
    });
  });

  /* Signup */
  const signupBtn = document.getElementById('signup-btn');
  if (signupBtn) {
    signupBtn.addEventListener('click', async () => {
      const username = document.getElementById('signup-username').value.trim();
      const password = document.getElementById('signup-password').value.trim();
      if (!username || !password) return showAlert(alert, 'Please fill in all fields.');

      setLoading(signupBtn, true);
      try {
        const res  = await fetch(`${API}/signup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        showAlert(alert, data.message + ' Switching to login…', 'success');
        setTimeout(() => {
          document.querySelector('[data-tab="login"]').click();
          document.getElementById('login-username').value = username;
        }, 1500);
      } catch (e) {
        showAlert(alert, e.message);
      } finally {
        setLoading(signupBtn, false);
      }
    });
  }

  /* Login */
  const loginBtn = document.getElementById('login-btn');
  if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value.trim();
      if (!username || !password) return showAlert(alert, 'Please fill in all fields.');

      setLoading(loginBtn, true);
      try {
        const res  = await fetch(`${API}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        window.location.href = 'user_dashboard.html';
      } catch (e) {
        showAlert(alert, e.message);
        setLoading(loginBtn, false);
      }
    });
  }
}

/* ─────────────────────────────────────────────
   PAGE: admin_login.html
   ───────────────────────────────────────────── */

function initAdminLoginPage() {
  const loginBtn = document.getElementById('admin-login-btn');
  const alert    = document.getElementById('auth-alert');
  if (!loginBtn) return;

  loginBtn.addEventListener('click', async () => {
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value.trim();
    if (!username || !password) return showAlert(alert, 'Please fill in all fields.');

    setLoading(loginBtn, true);
    try {
      const res  = await fetch(`${API}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.href = 'admin_dashboard.html';
    } catch (e) {
      showAlert(alert, e.message);
      setLoading(loginBtn, false);
    }
  });
}

/* ─────────────────────────────────────────────
   PAGE: user_dashboard.html
   ───────────────────────────────────────────── */

function initUserDashboard() {
  const welcomeEl   = document.getElementById('welcome-name');
  const reportsList = document.getElementById('reports-list');
  const submitBtn   = document.getElementById('submit-btn');
  const textarea    = document.getElementById('report-desc');
  const submitAlert = document.getElementById('submit-alert');
  const logoutBtn   = document.getElementById('logout-btn');

  if (!welcomeEl) return;

  /* Load dashboard data */
  async function loadDashboard() {
    try {
      const res  = await fetch(`${API}/user/dashboard`, { credentials: 'include' });
      if (res.status === 401) { window.location.href = 'index.html'; return; }
      const data = await res.json();

      welcomeEl.textContent = data.username;
      renderReports(data.reports);
    } catch {
      reportsList.innerHTML = '<p class="empty-state">⚠️ Could not load reports. Is the server running?</p>';
    }
  }

  function renderReports(reports) {
    if (!reports.length) {
      reportsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <p>No reports yet. Submit your first one above!</p>
        </div>`;
      return;
    }

    reportsList.innerHTML = reports.map((r, i) => `
      <div class="report-card" style="animation-delay:${i * 0.06}s">
        <div class="report-icon">🗑️</div>
        <div class="report-body">
          <div class="report-meta">
            ${badgeHTML(r.status)}
            <span class="report-time">🕐 ${formatDate(r.timestamp)}</span>
          </div>
          <p class="report-desc">${escapeHTML(r.description)}</p>
        </div>
      </div>`).join('');
  }

  /* Submit report */
  submitBtn.addEventListener('click', async () => {
    const description = textarea.value.trim();
    if (!description) return showAlert(submitAlert, 'Please describe the issue.');

    setLoading(submitBtn, true);
    try {
      const res  = await fetch(`${API}/user/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ description })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showAlert(submitAlert, data.message, 'success');
      textarea.value = '';
      await loadDashboard();
      setTimeout(() => hideAlert(submitAlert), 3000);
    } catch (e) {
      showAlert(submitAlert, e.message);
    } finally {
      setLoading(submitBtn, false);
    }
  });

  /* Logout */
  logoutBtn.addEventListener('click', async () => {
    await fetch(`${API}/logout`, { method: 'POST', credentials: 'include' });
    window.location.href = 'index.html';
  });

  loadDashboard();
}

/* ─────────────────────────────────────────────
   PAGE: admin_dashboard.html
   ───────────────────────────────────────────── */

function initAdminDashboard() {
  const adminName   = document.getElementById('admin-name');
  const reportsList = document.getElementById('admin-reports-list');
  const statTotal   = document.getElementById('stat-total');
  const statPending = document.getElementById('stat-pending');
  const statResolved= document.getElementById('stat-resolved');
  const logoutBtn   = document.getElementById('admin-logout-btn');

  if (!adminName) return;

  async function loadReports() {
    try {
      const res  = await fetch(`${API}/admin/dashboard`, { credentials: 'include' });
      if (res.status === 401) { window.location.href = 'admin_login.html'; return; }
      const data = await res.json();

      adminName.textContent = data.admin;

      const pending  = data.reports.filter(r => r.status === 'Pending').length;
      const resolved = data.reports.filter(r => r.status === 'Resolved').length;
      statTotal.textContent   = data.reports.length;
      statPending.textContent = pending;
      statResolved.textContent= resolved;

      renderAdminReports(data.reports);
    } catch {
      reportsList.innerHTML = '<p class="empty-state">⚠️ Could not load reports. Is the server running?</p>';
    }
  }

  function renderAdminReports(reports) {
    if (!reports.length) {
      reportsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <p>No reports submitted yet.</p>
        </div>`;
      return;
    }

    reportsList.innerHTML = reports.map((r, i) => `
      <div class="report-card" id="rcard-${r.id}" style="animation-delay:${i * 0.05}s">
        <div class="report-icon">🗑️</div>
        <div class="report-body">
          <div class="report-meta">
            <span class="report-user">👤 ${escapeHTML(r.username)}</span>
            ${badgeHTML(r.status)}
            <span class="report-time">🕐 ${formatDate(r.timestamp)}</span>
          </div>
          <p class="report-desc">${escapeHTML(r.description)}</p>
          <div class="report-actions">
            <select class="status-select" id="sel-${r.id}">
              <option value="Pending"  ${r.status==='Pending'  ? 'selected':''}>⏳ Pending</option>
              <option value="Resolved" ${r.status==='Resolved' ? 'selected':''}>✓ Resolved</option>
            </select>
            <button class="btn btn-sm btn-primary" onclick="updateReport(${r.id})">
              Update
            </button>
            <span id="msg-${r.id}" style="font-size:.8rem;color:var(--green);display:none">Saved ✓</span>
          </div>
        </div>
      </div>`).join('');
  }

  logoutBtn.addEventListener('click', async () => {
    await fetch(`${API}/admin/logout`, { method: 'POST', credentials: 'include' });
    window.location.href = 'admin_login.html';
  });

  loadReports();
}

/** Called from inline onclick in admin dashboard */
async function updateReport(id) {
  const select = document.getElementById(`sel-${id}`);
  const msgEl  = document.getElementById(`msg-${id}`);
  const status = select.value;

  try {
    const res = await fetch(`${API}/admin/update/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    msgEl.style.display = 'inline';
    setTimeout(() => { msgEl.style.display = 'none'; }, 2000);

    // Update badge in-place
    const card  = document.getElementById(`rcard-${id}`);
    const badge = card.querySelector('.badge');
    badge.outerHTML = badgeHTML(status);
  } catch (e) {
    alert('Error: ' + e.message);
  }
}

/** Simple XSS prevention */
function escapeHTML(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/* ── Route to correct init function based on page ── */
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop();
  if (page === 'index.html' || page === '' || page === 'login.html') initAuthPage();
  else if (page === 'admin_login.html')    initAdminLoginPage();
  else if (page === 'user_dashboard.html') initUserDashboard();
  else if (page === 'admin_dashboard.html') initAdminDashboard();
});
