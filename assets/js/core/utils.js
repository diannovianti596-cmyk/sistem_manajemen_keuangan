/* =========================================================
   utils.js — Fungsi bantu yang dipakai semua halaman.
   Berisi: ikon, format uang/tanggal, toast, modal,
   validasi form, kartu statistik, opsi grafik.
   ========================================================= */

/* ---------- 1. Ikon SVG (warna ikut teks lewat currentColor) ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  income: '<path d="M12 5v14M5 12l7 7 7-7"/>',
  expense: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  wallet: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20M16 15h2"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20"/>',
};

function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

// Isi semua <span data-icon="nama"></span> dengan SVG-nya
function renderIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon, el.dataset.size || 18);
  });
}

/* ---------- 2. Format angka & tanggal ---------- */
const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});
const compactFormatter = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

function formatRupiah(n) {
  return rupiahFormatter.format(n || 0);        // 1500000 -> "Rp 1.500.000"
}
function formatCompact(n) {
  return compactFormatter.format(n || 0);       // 1500000 -> "1,5 jt"
}
function formatDate(isoDate) {
  // 'T00:00:00' agar tanggal tidak bergeser karena zona waktu
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
function toDateInput(d) {                       // Date -> 'YYYY-MM-DD' (waktu lokal)
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function toMonthKey(d) {                        // Date -> 'YYYY-MM'
  return toDateInput(d).slice(0, 7);
}
function monthLabel(key, long = false) {        // '2026-12' -> "Des 2026" / "Desember 2026"
  return new Date(`${key}-01T00:00:00`).toLocaleDateString('id-ID', {
    month: long ? 'long' : 'short',
    year: 'numeric',
  });
}
function lastMonthKeys(n) {                     // n bulan terakhir, urut lama -> baru
  const now = new Date();
  const keys = [];
  for (let i = n - 1; i >= 0; i--) keys.push(toMonthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)));
  return keys;
}
function sumAmount(list, type) {                // total nominal, bisa difilter tipe
  return list.filter((t) => !type || t.type === type).reduce((sum, t) => sum + t.amount, 0);
}
function initials(name) {                       // "Pengguna Demo" -> "PD"
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

// Cegah teks dari user dibaca sebagai HTML (keamanan XSS)
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/* ---------- 3. Toast (notifikasi kecil di pojok) ---------- */
function showToast(message, type = 'info') {
  let box = document.querySelector('.toast-container');
  if (!box) {
    box = document.createElement('div');
    box.className = 'toast-container';
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.appendChild(box);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  box.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* ---------- 4. Modal ---------- */
function openModal(modal) {
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';      // halaman belakang tidak ikut scroll
  modal.querySelector('input:not([type=hidden]):not([type=radio]), select, textarea')?.focus();
}
function closeModal(modal) {
  modal.classList.add('hidden');
  document.body.style.overflow = '';
}
// Tutup modal: tombol [data-close-modal], klik latar gelap, atau tombol Esc
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close-modal]')) closeModal(e.target.closest('.modal-backdrop'));
  else if (e.target.classList.contains('modal-backdrop')) closeModal(e.target);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop:not(.hidden)').forEach(closeModal);
});

/* ---------- 5. Form ---------- */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
// Tampilkan / hapus pesan error di bawah input
function setFieldError(input, message) {
  const group = input.closest('.form-group') || input.parentElement;
  let err = group.querySelector('.form-error');
  if (!err) {
    err = document.createElement('span');
    err.className = 'form-error';
    group.appendChild(err);
  }
  input.classList.toggle('is-invalid', Boolean(message));
  err.textContent = message || '';
  return !message;                              // true jika valid
}
function clearFormErrors(form) {
  form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  form.querySelectorAll('.form-error').forEach((el) => (el.textContent = ''));
}
// Tombol jadi loading (spinner) agar tidak diklik dua kali
function setLoading(button, loading, text = 'Memproses...') {
  if (loading) {
    button.dataset.label = button.innerHTML;
    button.innerHTML = `<span class="spinner"></span> ${text}`;
    button.disabled = true;
  } else {
    button.innerHTML = button.dataset.label;
    button.disabled = false;
  }
}

// Pesan besar di atas form (login/register). Butuh <div id="form-alert" class="alert hidden">
function showFormAlert(message, type = 'error') {
  const box = document.getElementById('form-alert');
  box.className = `alert alert-${type}`;
  box.textContent = message;
}

// Tombol mata di setiap input password: klik untuk tampilkan / sembunyikan.
// Dipasang otomatis ke semua <input type="password"> di halaman.
function initPasswordToggles(root = document) {
  root.querySelectorAll('input[type="password"]').forEach((input) => {
    if (input.dataset.toggle) return; // sudah dipasang
    input.dataset.toggle = 'on';

    const wrap = document.createElement('div');
    wrap.className = 'password-field';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);

    const button = document.createElement('button');
    button.type = 'button'; // bukan submit, agar form tidak terkirim
    button.className = 'password-toggle';
    wrap.appendChild(button);

    const setVisible = (visible) => {
      input.type = visible ? 'text' : 'password';
      button.innerHTML = icon(visible ? 'eyeOff' : 'eye');
      button.setAttribute('aria-label', visible ? 'Sembunyikan password' : 'Tampilkan password');
      button.setAttribute('aria-pressed', visible);
    };
    setVisible(false);

    button.addEventListener('click', () => {
      setVisible(input.type === 'password');
      input.focus();
    });
    input.form?.addEventListener('reset', () => setVisible(false)); // form dikosongkan -> sembunyikan lagi
  });
}
initPasswordToggles();

// Halaman login/register: jika browser masih login, tampilkan akun aktif + pilihan ganti akun
// (1 browser = 1 akun login. Untuk 2 akun sekaligus, pakai jendela Incognito.)
async function showExistingSession() {
  const { data } = await db.auth.getSession();
  const email = data.session?.user.email;
  if (!email) return;
  const box = document.getElementById('form-alert');
  box.className = 'alert alert-success';
  box.innerHTML = `Anda sedang masuk sebagai <strong>${escapeHtml(email)}</strong>.
    <a href="dashboard.html">Buka dashboard</a> atau <a href="#" id="switch-account">keluar untuk ganti akun</a>.`;
  document.getElementById('switch-account').addEventListener('click', async (e) => {
    e.preventDefault();
    await db.auth.signOut();
    box.className = 'alert hidden';
    showToast('Berhasil keluar. Silakan gunakan akun lain.', 'success');
  });
}

// Terjemahkan error Supabase Auth ke bahasa Indonesia
function authErrorMessage(error) {
  if (error?.name === 'AuthRetryableFetchError') return 'Tidak bisa terhubung ke server. Periksa koneksi internet Anda.';
  const messages = {
    invalid_credentials: 'Email atau password salah.',
    email_not_confirmed: 'Email belum dikonfirmasi. Cek inbox (atau folder spam) Anda.',
    user_already_exists: 'Email sudah terdaftar. Silakan masuk.',
    email_exists: 'Email sudah terdaftar. Silakan masuk.',
    weak_password: 'Password terlalu lemah. Gunakan minimal 6 karakter.',
    same_password: 'Password baru harus berbeda dari password lama.',
    over_email_send_rate_limit: 'Terlalu banyak email dikirim. Coba lagi beberapa menit lagi.',
    over_request_rate_limit: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
    email_address_invalid: 'Alamat email tidak valid.',
  };
  return messages[error?.code] || error?.message || 'Terjadi kesalahan. Coba lagi.';
}

/* ---------- 6. Event perubahan data ---------- */
// Dipanggil setelah tambah/edit/hapus, halaman yang mendengar akan render ulang
function notifyDataChanged() {
  document.dispatchEvent(new CustomEvent('data:changed'));
}

/* ---------- 7. Komponen HTML kecil ---------- */
// Kartu statistik. tone: navy | green | red | amber
function statCardHtml({ label, value, iconName, tone = 'navy', note = '' }) {
  return `
    <div class="card stat-card">
      <div class="stat-icon ${tone}">${icon(iconName, 20)}</div>
      <span class="stat-label">${label}</span>
      <span class="stat-value">${value}</span>
      ${note ? `<span class="stat-note">${note}</span>` : ''}
    </div>`;
}
// Progress bar anggaran: hijau < 80%, kuning 80–99%, merah >= 100%
function progressBarHtml(percent) {
  const status = percent >= 100 ? 'danger' : percent >= 80 ? 'warning' : '';
  return `
    <div class="progress" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100">
      <div class="progress-bar ${status}" style="width:${Math.min(percent, 100)}%"></div>
    </div>`;
}

/* ---------- 8. Pengaturan grafik (Chart.js) ---------- */
if (window.Chart) {
  Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  Chart.defaults.color = '#64748b';
}
// Untuk grafik batang/garis dengan sumbu Rupiah
function axisChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${formatRupiah(c.parsed.y)}` } },
    },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true, grid: { color: '#e9edf3' }, ticks: { callback: (v) => formatCompact(v) } },
    },
  };
}
// Untuk grafik donat
function doughnutChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: (c) => `${c.label}: ${formatRupiah(c.parsed)}` } },
    },
  };
}
