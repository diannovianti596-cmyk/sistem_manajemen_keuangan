/* =========================================================
   budgets.js — Anggaran bulanan per kategori pengeluaran:
   ringkasan, progress pemakaian, tambah, edit, hapus.
   ========================================================= */

const monthInput = document.getElementById('budget-month');
const budgetModal = document.getElementById('budget-modal');
const budgetForm = document.getElementById('budget-form');
monthInput.value = toMonthKey(new Date()); // default: bulan ini

const selectedMonth = () => monthInput.value || toMonthKey(new Date());

function badgeClass(percent) {
  return percent >= 100 ? 'badge-expense' : percent >= 80 ? 'badge-warning' : 'badge-income';
}

function renderBudgets() {
  const key = selectedMonth();
  const usage = getBudgetUsage(key);
  const total = usage.reduce((s, b) => s + b.amount, 0);
  const used = usage.reduce((s, b) => s + b.used, 0);
  const over = usage.filter((b) => b.percent >= 100).length;

  document.getElementById('budget-title').textContent = `Anggaran ${monthLabel(key, true)}`;
  document.getElementById('budget-stats').innerHTML = [
    statCardHtml({ label: 'Total Anggaran', value: formatRupiah(total), iconName: 'target', tone: 'navy', note: `${usage.length} kategori` }),
    statCardHtml({ label: 'Terpakai', value: formatRupiah(used), iconName: 'expense', tone: 'red', note: `${total ? Math.round((used / total) * 100) : 0}% dari anggaran` }),
    statCardHtml({ label: 'Sisa', value: formatRupiah(total - used), iconName: 'wallet', tone: 'green' }),
    statCardHtml({ label: 'Melebihi Batas', value: `${over} kategori`, iconName: 'alert', tone: 'amber' }),
  ].join('');

  const list = document.getElementById('budget-list');
  if (!usage.length) {
    list.innerHTML = '<div class="empty-state">Belum ada anggaran untuk bulan ini. Klik "Atur Anggaran" untuk membuat.</div>';
    return;
  }
  list.innerHTML = usage.map((b) => `
    <div class="budget-item">
      <div class="budget-head">
        <strong><span class="cat-dot" style="background:${b.category.color}"></span>${escapeHtml(b.category.name)}</strong>
        <div class="flex items-center gap-2">
          <span class="badge ${badgeClass(b.percent)}">${b.percent}%</span>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-action="edit" data-id="${b.id}" aria-label="Edit">${icon('edit', 16)}</button>
            <button class="btn btn-ghost btn-sm danger" data-action="delete" data-id="${b.id}" aria-label="Hapus">${icon('trash', 16)}</button>
          </div>
        </div>
      </div>
      ${progressBarHtml(b.percent)}
      <div class="budget-foot">
        <span>Terpakai ${formatRupiah(b.used)} dari ${formatRupiah(b.amount)}</span>
        <span class="${b.remaining < 0 ? 'text-expense fw-bold' : ''}">${b.remaining < 0 ? 'Lebih ' + formatRupiah(-b.remaining) : 'Sisa ' + formatRupiah(b.remaining)}</span>
      </div>
    </div>`).join('');
}

// budget = null -> tambah; objek -> edit
function openBudgetModal(budget = null) {
  const key = selectedMonth();
  const f = budgetForm.elements;
  budgetForm.reset();
  clearFormErrors(budgetForm);

  // Satu kategori hanya boleh punya satu anggaran per bulan
  const taken = STORE.budgets.filter((b) => b.month === key && b.id !== budget?.id).map((b) => b.categoryId);
  const options = STORE.categories
    .filter((c) => c.type === 'expense' && !taken.includes(c.id))
    .map((c) => `<option value="${c.id}"${c.id === budget?.categoryId ? ' selected' : ''}>${escapeHtml(c.name)}</option>`)
    .join('');
  f.category.innerHTML = `<option value="">Pilih kategori</option>${options}`;

  f.budgetId.value = budget ? budget.id : '';
  f.amount.value = budget ? budget.amount : '';
  document.getElementById('budget-month-hint').textContent = `Berlaku untuk ${monthLabel(key, true)}.`;
  document.getElementById('budget-modal-title').textContent = budget ? 'Edit Anggaran' : 'Atur Anggaran';
  openModal(budgetModal);
}

budgetForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = budgetForm.elements;
  const data = { categoryId: f.category.value, amount: Number(f.amount.value), month: selectedMonth() };
  const valid = [
    setFieldError(f.category, data.categoryId ? '' : 'Pilih kategori.'),
    setFieldError(f.amount, data.amount > 0 ? '' : 'Batas harus lebih dari 0.'),
  ].every(Boolean);
  if (!valid) return;

  const id = f.budgetId.value;
  const button = budgetForm.querySelector('button[type="submit"]');
  setLoading(button, true, 'Menyimpan...');
  try {
    await saveBudget(data, id);
    closeModal(budgetModal);
    showToast(id ? 'Anggaran diperbarui.' : 'Anggaran ditambahkan.', 'success');
  } catch (err) {
    showToast(err.code === '23505' ? 'Kategori ini sudah punya anggaran di bulan tersebut.' : dbErrorMessage(err), 'error');
  } finally {
    setLoading(button, false);
  }
});

document.getElementById('budget-list').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const budget = STORE.budgets.find((b) => b.id === btn.dataset.id);
  if (btn.dataset.action === 'edit') openBudgetModal(budget);
  if (btn.dataset.action === 'delete' && confirm(`Hapus anggaran ${getCategory(budget.categoryId).name}?`)) {
    btn.disabled = true;
    try {
      await deleteBudget(budget.id);
      showToast('Anggaran dihapus.', 'success');
    } catch (err) {
      btn.disabled = false;
      showToast(dbErrorMessage(err), 'error');
    }
  }
});

monthInput.addEventListener('change', renderBudgets);
document.getElementById('add-budget-btn').addEventListener('click', () => openBudgetModal());
document.addEventListener('data:changed', renderBudgets);
renderBudgets();
