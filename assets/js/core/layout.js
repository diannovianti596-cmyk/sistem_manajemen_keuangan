/* =========================================================
   layout.js — Kerangka semua halaman aplikasi:
   sidebar, topbar (notifikasi + profil), dan modal
   "Tambah Transaksi" yang bisa dibuka dari halaman mana pun.

   Syarat HTML halaman:
     <body data-page="dashboard" data-title="Dashboard">
       <div class="app">
         <div class="main"> <main class="content">...</main> </div>
       </div>
   Butuh: supabase-client.js, utils.js, store.js,
   auth-guard.js (dimuat sebelum file ini).
   ========================================================= */

// Menu sidebar. "section" = judul kelompok menu.
const NAV_ITEMS = [
  { section: 'Menu' },
  { page: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'home' },
  { section: 'Transaksi' },
  { page: 'income', label: 'Pemasukan', href: 'income.html', icon: 'income' },
  { page: 'expense', label: 'Pengeluaran', href: 'expense.html', icon: 'expense' },
  { page: 'transactions', label: 'Semua Transaksi', href: 'transactions.html', icon: 'list' },
  { section: 'Kelola' },
  { page: 'categories', label: 'Kategori', href: 'categories.html', icon: 'tag' },
  { page: 'budgets', label: 'Anggaran', href: 'budgets.html', icon: 'wallet' },
  { page: 'reports', label: 'Laporan', href: 'reports.html', icon: 'chart' },
  { section: 'Akun' },
  { page: 'profile', label: 'Profil', href: 'profile.html', icon: 'user' },
];

/* ---------- Template HTML ---------- */
function renderSidebar(activePage) {
  const items = NAV_ITEMS.map((item) => {
    if (item.section) return `<li class="nav-section">${item.section}</li>`;
    const active = item.page === activePage;
    return `
      <li>
        <a href="${item.href}" class="nav-link${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}>
          ${icon(item.icon)} ${item.label}
        </a>
      </li>`;
  }).join('');

  return `
    <aside class="sidebar" id="sidebar">
      <a href="dashboard.html" class="sidebar-brand">
        <img src="../assets/img/logo.svg" alt="" /> FinTrack
      </a>
      <nav aria-label="Menu utama"><ul class="nav">${items}</ul></nav>
      <div class="sidebar-footer">
        <button type="button" class="nav-link" data-logout>${icon('logout')} Keluar</button>
      </div>
    </aside>
    <div class="sidebar-overlay" id="sidebar-overlay"></div>`;
}

// Nama, email, inisial diisi oleh renderUserInfo() setelah auth-guard.js memuat data user
// Notifikasi diisi renderNotifications() setelah data dimuat
function renderTopbar(title) {
  return `
    <header class="topbar">
      <div class="topbar-left">
        <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Buka menu" aria-controls="sidebar">${icon('menu')}</button>
        <img src="../assets/img/logo.svg" alt="FinTrack" class="topbar-logo" />
        <span class="topbar-app">FinTrack</span>
        <span class="topbar-sep" aria-hidden="true">/</span>
        <h1 class="topbar-title">${title}</h1>
      </div>

      <div class="topbar-actions">
        <button class="btn btn-primary btn-sm" id="quick-add" aria-label="Tambah transaksi">
          ${icon('plus', 16)} <span class="hide-mobile">Tambah Transaksi</span>
        </button>

        <div class="dropdown">
          <button class="icon-btn" data-dropdown="notif-menu" aria-label="Notifikasi" aria-expanded="false">
            ${icon('bell')}
            <span class="dot-badge hidden" id="notif-badge"></span>
          </button>
          <div class="dropdown-menu notif-menu" id="notif-menu" hidden>
            <div class="dropdown-header">Notifikasi</div>
            <ul class="notif-list" id="notif-list"></ul>
          </div>
        </div>

        <div class="dropdown">
          <button class="avatar-btn" data-dropdown="profile-menu" aria-label="Menu profil" aria-expanded="false">
            <span class="avatar" data-user-initials></span>
            <span class="hide-mobile" data-user-name></span>
          </button>
          <div class="dropdown-menu" id="profile-menu" hidden>
            <div class="dropdown-header">
              <span data-user-name></span>
              <span class="text-muted text-sm" style="display:block;font-weight:400" data-user-email></span>
            </div>
            <a href="profile.html">${icon('user', 16)} Profil Saya</a>
            <button type="button" data-logout>${icon('logout', 16)} Keluar</button>
          </div>
        </div>
      </div>
    </header>`;
}

function renderTransactionModal() {
  return `
    <div class="modal-backdrop hidden" id="tx-modal" role="dialog" aria-modal="true" aria-labelledby="tx-modal-title">
      <div class="modal">
        <div class="modal-header">
          <h2 class="card-title" id="tx-modal-title">Tambah Transaksi</h2>
          <button type="button" class="btn btn-ghost" data-close-modal aria-label="Tutup">${icon('x')}</button>
        </div>
        <form id="tx-form" novalidate>
          <input type="hidden" name="txId" />
          <div class="segmented" role="radiogroup" aria-label="Jenis transaksi">
            <label><input type="radio" name="type" value="income" /><span>Pemasukan</span></label>
            <label><input type="radio" name="type" value="expense" /><span>Pengeluaran</span></label>
          </div>
          <div class="form-group">
            <label class="form-label" for="tx-amount">Jumlah (Rp)</label>
            <input class="form-control" id="tx-amount" name="amount" type="number" min="1" step="1" inputmode="numeric" placeholder="0" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="tx-category">Kategori</label>
              <select class="form-control" id="tx-category" name="category"></select>
            </div>
            <div class="form-group">
              <label class="form-label" for="tx-date">Tanggal</label>
              <input class="form-control" id="tx-date" name="date" type="date" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="tx-note">Catatan</label>
            <input class="form-control" id="tx-note" name="note" type="text" maxlength="100" placeholder="Contoh: Makan siang" />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" data-close-modal>Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>`;
}

/* ---------- Notifikasi: anggaran bulan ini yang hampir/sudah habis ---------- */
function renderNotifications() {
  const alerts = getBudgetUsage(toMonthKey(new Date()))
    .filter((b) => b.percent >= 80)
    .sort((a, b) => b.percent - a.percent);
  const badge = document.getElementById('notif-badge');
  badge.textContent = alerts.length;
  badge.classList.toggle('hidden', !alerts.length);
  document.getElementById('notif-list').innerHTML = alerts.length
    ? alerts.map((b) => `
        <li class="notif-item unread">
          <p>Anggaran <strong>${escapeHtml(b.category.name)}</strong> ${b.percent >= 100 ? 'sudah melebihi batas' : 'hampir habis'}.</p>
          <span class="text-muted text-sm">Terpakai ${b.percent}% · ${formatRupiah(b.used)} dari ${formatRupiah(b.amount)}</span>
        </li>`).join('')
    : '<li class="notif-item text-muted">Belum ada notifikasi.</li>';
}

/* ---------- Data user di header ---------- */
// textContent (bukan innerHTML) = nama dari user aman, tidak dibaca sebagai HTML
function renderUserInfo() {
  document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = currentUser.name));
  document.querySelectorAll('[data-user-email]').forEach((el) => (el.textContent = currentUser.email));
  document.querySelectorAll('[data-user-initials]').forEach((el) => (el.textContent = initials(currentUser.name || '?')));
}

/* ---------- Logout ---------- */
async function logout(button) {
  setLoading(button, true, 'Keluar...');
  await db.auth.signOut();
  window.location.replace('login.html');
}

/* ---------- Kategori di <select> ---------- */
// type kosong = semua kategori. placeholder = teks opsi pertama.
function fillCategoryOptions(select, type, selectedId = '', placeholder = 'Pilih kategori') {
  const options = STORE.categories
    .filter((c) => !type || c.type === type)
    .map((c) => `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${escapeHtml(c.name)}</option>`)
    .join('');
  select.innerHTML = `<option value="">${placeholder}</option>${options}`;
}

/* ---------- Modal transaksi (tambah & edit) ---------- */
// tx = null -> tambah baru; tx = objek -> edit
function openTransactionModal(tx = null) {
  const modal = document.getElementById('tx-modal');
  const form = document.getElementById('tx-form');
  const f = form.elements;
  form.reset();
  clearFormErrors(form);

  const type = tx ? tx.type : document.body.dataset.txType || 'expense';
  f.txId.value = tx ? tx.id : '';
  f.type.value = type;
  fillCategoryOptions(f.category, type, tx ? tx.categoryId : '');
  f.amount.value = tx ? tx.amount : '';
  f.date.value = tx ? tx.date : toDateInput(new Date());
  f.note.value = tx ? tx.note : '';
  document.getElementById('tx-modal-title').textContent = tx ? 'Edit Transaksi' : 'Tambah Transaksi';
  openModal(modal);
}

async function handleTransactionSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const f = form.elements;
  const data = {
    type: f.type.value,
    amount: Number(f.amount.value),
    categoryId: f.category.value,
    date: f.date.value,
    note: f.note.value.trim(),
  };

  const valid = [
    setFieldError(f.amount, data.amount > 0 ? '' : 'Jumlah harus lebih dari 0.'),
    setFieldError(f.category, data.categoryId ? '' : 'Pilih kategori.'),
    setFieldError(f.date, data.date ? '' : 'Pilih tanggal.'),
  ].every(Boolean);
  if (!valid) return;

  if (!data.note) data.note = getCategory(data.categoryId).name;

  const id = f.txId.value;
  const button = form.querySelector('button[type="submit"]');
  setLoading(button, true, 'Menyimpan...');
  try {
    await saveTransaction(data, id); // simpan ke Supabase (store.js)
    closeModal(document.getElementById('tx-modal'));
    showToast(id ? 'Transaksi berhasil diperbarui.' : 'Transaksi berhasil ditambahkan.', 'success');
  } catch (err) {
    showToast(dbErrorMessage(err), 'error');
  } finally {
    setLoading(button, false);
  }
}

/* ---------- Jalankan saat halaman dibuka ---------- */
(function initLayout() {
  const { page, title } = document.body.dataset;
  document.querySelector('.app').insertAdjacentHTML('afterbegin', renderSidebar(page));
  document.querySelector('.main').insertAdjacentHTML('afterbegin', renderTopbar(title));
  document.body.insertAdjacentHTML('beforeend', renderTransactionModal());
  renderIcons(); // ikon <span data-icon> di HTML halaman

  // Sidebar mobile: buka/tutup
  const sidebar = document.getElementById('sidebar');
  document.getElementById('menu-toggle').addEventListener('click', () => sidebar.classList.add('open'));
  document.getElementById('sidebar-overlay').addEventListener('click', () => sidebar.classList.remove('open'));

  // Dropdown notifikasi & profil: klik tombol = buka/tutup, klik di luar = tutup
  document.addEventListener('click', (e) => {
    const clicked = e.target.closest('[data-dropdown]');
    document.querySelectorAll('[data-dropdown]').forEach((btn) => {
      const menu = document.getElementById(btn.dataset.dropdown);
      if (btn !== clicked && menu.contains(e.target)) return; // klik di dalam menu: biarkan
      const open = btn === clicked ? menu.hidden : false;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open);
    });
  });

  // Modal transaksi
  const form = document.getElementById('tx-form');
  form.addEventListener('submit', handleTransactionSubmit);
  form.addEventListener('change', (e) => {
    if (e.target.name === 'type') fillCategoryOptions(form.elements.category, e.target.value);
  });
  document.getElementById('quick-add').addEventListener('click', () => openTransactionModal());

  // Semua tombol [data-logout] (sidebar & menu profil)
  document.querySelectorAll('[data-logout]').forEach((btn) => btn.addEventListener('click', () => logout(btn)));

  renderNotifications();
  document.addEventListener('data:changed', renderNotifications);
})();
