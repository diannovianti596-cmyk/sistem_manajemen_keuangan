/* =========================================================
   transactions.js — Dipakai 3 halaman sekaligus:
     income.html        <body data-tx-type="income">
     expense.html       <body data-tx-type="expense">
     transactions.html  <body data-tx-type="">  (semua)
   Fitur: ringkasan, filter, pencarian, tabel, pagination,
   edit & hapus. Tambah/edit memakai modal dari layout.js.
   ========================================================= */

const PAGE_TYPE = document.body.dataset.txType || ''; // '' = semua tipe
const PAGE_SIZE = 10;
let currentPage = 1;

const els = {
  search: document.getElementById('f-search'),
  category: document.getElementById('f-category'),
  month: document.getElementById('f-month'),
  type: document.getElementById('f-type'),          // hanya ada di transactions.html
  summary: document.getElementById('summary'),
  body: document.getElementById('tx-body'),
  pagination: document.getElementById('pagination'),
};

// Ambil transaksi sesuai semua filter
function getFiltered() {
  const q = els.search.value.trim().toLowerCase();
  const type = PAGE_TYPE || (els.type ? els.type.value : '');
  return STORE.transactions.filter((t) =>
    (!type || t.type === type) &&
    (!els.category.value || t.categoryId === els.category.value) &&
    (!els.month.value || t.date.startsWith(els.month.value)) &&
    (!q || t.note.toLowerCase().includes(q) || getCategory(t.categoryId).name.toLowerCase().includes(q)));
}

function renderSummary(list) {
  const income = sumAmount(list, 'income');
  const expense = sumAmount(list, 'expense');
  let cards;

  if (PAGE_TYPE) {
    const isIncome = PAGE_TYPE === 'income';
    const total = isIncome ? income : expense;
    cards = [
      { label: isIncome ? 'Total Pemasukan' : 'Total Pengeluaran', value: formatRupiah(total), iconName: PAGE_TYPE, tone: isIncome ? 'green' : 'red' },
      { label: 'Jumlah Transaksi', value: list.length, iconName: 'hash', tone: 'navy' },
      { label: 'Rata-rata per Transaksi', value: formatRupiah(list.length ? Math.round(total / list.length) : 0), iconName: 'chart', tone: 'amber' },
    ];
  } else {
    cards = [
      { label: 'Total Pemasukan', value: formatRupiah(income), iconName: 'income', tone: 'green' },
      { label: 'Total Pengeluaran', value: formatRupiah(expense), iconName: 'expense', tone: 'red' },
      { label: 'Selisih', value: formatRupiah(income - expense), iconName: 'wallet', tone: 'navy' },
    ];
  }
  els.summary.innerHTML = cards.map(statCardHtml).join('');
}

function rowHtml(t) {
  const cat = getCategory(t.categoryId);
  const isIncome = t.type === 'income';
  return `
    <tr>
      <td>${formatDate(t.date)}</td>
      <td>${escapeHtml(t.note)}</td>
      <td><span class="cat-dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</td>
      ${PAGE_TYPE ? '' : `<td><span class="badge badge-${t.type}">${isIncome ? 'Pemasukan' : 'Pengeluaran'}</span></td>`}
      <td class="text-right fw-bold ${isIncome ? 'text-income' : 'text-expense'}">${isIncome ? '+' : '−'}${formatRupiah(t.amount)}</td>
      <td class="text-right">
        <div class="table-actions">
          <button class="btn btn-ghost btn-sm" data-action="edit" data-id="${t.id}" aria-label="Edit">${icon('edit', 16)}</button>
          <button class="btn btn-ghost btn-sm danger" data-action="delete" data-id="${t.id}" aria-label="Hapus">${icon('trash', 16)}</button>
        </div>
      </td>
    </tr>`;
}

function renderTable() {
  const list = getFiltered();
  renderSummary(list);

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages);
  const rows = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  els.body.innerHTML = rows.length
    ? rows.map(rowHtml).join('')
    : `<tr><td colspan="${PAGE_TYPE ? 5 : 6}"><div class="empty-state">Tidak ada transaksi yang cocok dengan filter.</div></td></tr>`;

  els.pagination.innerHTML = `
    <span>Menampilkan ${rows.length} dari ${list.length} transaksi</span>
    <div class="flex items-center gap-2">
      <button class="btn btn-outline btn-sm" data-nav="prev" ${currentPage === 1 ? 'disabled' : ''}>Sebelumnya</button>
      <span>${currentPage} / ${totalPages}</span>
      <button class="btn btn-outline btn-sm" data-nav="next" ${currentPage === totalPages ? 'disabled' : ''}>Berikutnya</button>
    </div>`;
}

/* ---------- Event ---------- */
fillCategoryOptions(els.category, PAGE_TYPE, '', 'Semua kategori');

// Filter berubah -> kembali ke halaman 1
document.querySelector('.filter-bar').addEventListener('input', (e) => {
  if (e.target === els.type) fillCategoryOptions(els.category, els.type.value, '', 'Semua kategori');
  currentPage = 1;
  renderTable();
});

// Tombol edit / hapus di tabel
els.body.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const tx = STORE.transactions.find((t) => t.id === btn.dataset.id);
  if (btn.dataset.action === 'edit') openTransactionModal(tx);
  if (btn.dataset.action === 'delete' && confirm(`Hapus transaksi "${tx.note}"?`)) {
    btn.disabled = true;
    try {
      await deleteTransaction(tx.id);
      showToast('Transaksi dihapus.', 'success');
    } catch (err) {
      btn.disabled = false;
      showToast(dbErrorMessage(err), 'error');
    }
  }
});

els.pagination.addEventListener('click', (e) => {
  const nav = e.target.closest('[data-nav]')?.dataset.nav;
  if (!nav) return;
  currentPage += nav === 'next' ? 1 : -1;
  renderTable();
});

document.getElementById('add-btn').addEventListener('click', () => openTransactionModal());
document.addEventListener('data:changed', renderTable);

renderTable();
