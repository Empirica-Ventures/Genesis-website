// Leads portal (team-leads.html): log in with the team password, then list form submissions from /api/leads.
'use strict';

(function () {
  const loginCard = document.getElementById('login-card');
  const loginError = document.getElementById('login-error');
  const loginBtn = document.getElementById('login-btn');
  const passwordInput = document.getElementById('password');
  const workspace = document.getElementById('workspace');
  const loadError = document.getElementById('load-error');
  const rows = document.getElementById('rows');
  const count = document.getElementById('count');
  const search = document.getElementById('search');
  const formFilter = document.getElementById('form-filter');

  let leads = [];

  function setError(el, message) {
    el.textContent = message || '';
    el.classList.toggle('is-visible', !!message);
  }

  function showLogin() {
    workspace.classList.remove('is-visible');
    loginCard.style.display = '';
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  // A Pakistani mobile as typed (0300 1234567, +92 300...) -> 923001234567, for a WhatsApp link
  function waNumber(phone) {
    let d = String(phone).replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.startsWith('0')) d = '92' + d.slice(1);
    return d.length >= 10 && d.length <= 15 ? d : '';
  }

  function cell(text, cls) {
    const td = document.createElement('td');
    if (cls) td.className = cls;
    td.textContent = text || '';
    return td;
  }

  // a number as a link that opens a WhatsApp chat with it
  function waCell(phone) {
    const td = cell('', 'nowrap');
    const wa = waNumber(phone || '');
    if (wa) {
      const a = document.createElement('a');
      a.href = 'https://wa.me/' + wa;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = phone;
      a.title = 'Open a WhatsApp chat';
      td.appendChild(a);
    } else {
      td.textContent = phone || '';
    }
    return td;
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const f = formFilter.value;
    const shown = leads.filter((l) => (!f || l.form === f) &&
      (!q || ['name', 'role', 'school', 'area', 'phone', 'whatsapp', 'email', 'notes', 'file'].some((k) => String(l[k] || '').toLowerCase().includes(q))));
    count.textContent = shown.length === leads.length ? `${leads.length} leads` : `${shown.length} of ${leads.length} leads`;
    rows.textContent = '';
    if (!shown.length) {
      const tr = document.createElement('tr');
      const td = cell(leads.length ? 'No leads match.' : 'No leads yet. They appear here as soon as someone fills in a form.', 'empty');
      td.colSpan = 12;
      tr.appendChild(td);
      rows.appendChild(tr);
      return;
    }
    for (const l of shown) {
      const tr = document.createElement('tr');
      tr.appendChild(cell(formatDate(l.receivedAt), 'nowrap'));
      const formTd = document.createElement('td');
      const tag = document.createElement('span');
      tag.className = 'tag tag--' + (['contact', 'order', 'madaris', 'training'].includes(l.form) ? l.form : 'download');
      tag.textContent = l.form === 'contact' ? 'Walkthrough' : (l.file || 'Download');
      formTd.appendChild(tag);
      tr.appendChild(formTd);
      tr.appendChild(cell(l.name));
      tr.appendChild(cell(l.role));
      tr.appendChild(cell(l.school));
      tr.appendChild(cell(l.area));
      tr.appendChild(waCell(l.phone));
      tr.appendChild(waCell(l.whatsapp));
      tr.appendChild(cell(l.email));
      tr.appendChild(cell(l.grades));
      tr.appendChild(cell(l.notes, 'notes'));
      tr.appendChild(cell(l.source));
      rows.appendChild(tr);
    }
  }

  async function loadLeads() {
    setError(loadError, '');
    try {
      const res = await fetch('/api/leads', { credentials: 'same-origin' });
      if (res.status === 401) { showLogin(); return false; }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load leads');
      leads = Array.isArray(data.leads) ? data.leads : [];
      loginCard.style.display = 'none';
      workspace.classList.add('is-visible');
      render();
      return true;
    } catch (err) {
      loginCard.style.display = 'none';
      workspace.classList.add('is-visible');
      setError(loadError, "Couldn't load leads. Refresh to try again.");
      return false;
    }
  }

  loginCard.addEventListener('submit', async (e) => {
    e.preventDefault();
    setError(loginError, '');
    loginBtn.disabled = true;
    loginBtn.textContent = 'Checking…';
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.value }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        passwordInput.value = '';
        await loadLeads();
      } else {
        setError(loginError, data.error || 'Something went wrong. Try again.');
      }
    } catch (err) {
      setError(loginError, 'Network error. Try again.');
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'Enter';
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }); } catch (err) { /* ignore */ }
    leads = [];
    showLogin();
  });

  search.addEventListener('input', render);
  formFilter.addEventListener('change', render);

  loadLeads();
})();
