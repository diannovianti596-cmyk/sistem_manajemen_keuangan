/* =========================================================
   categories.js — Manajemen kategori pemasukan & pengeluaran:
   tampil, tambah, edit, hapus.
   ========================================================= */

const catModal = document.getElementById('cat-modal');
const catForm = document.getElementById('cat-form');

function catItemHtml(c) {
  const used = DUMMY.transactions.filter((t) => t.categoryId === c.id).length;
  return `
    <li class="cat-item">
      <span class="cat-swatch" style="background:${c.color}1f;color:${c.color}">${icon('tag')}</span>
      <div class="tx-info">
        <strong>${escapeHtml(c.name)}</strong>
        <span>${used} transaksi</span>
      </div>
      <div class="table-actions">
        <button class="btn btn-ghost btn-sm" data-action="edit" data-id="${c.id}" aria-label="Edit ${escapeHtml(c.name)}">${icon('edit', 16)}</button>
        <button class="btn btn-ghost btn-sm danger" data-action="delete" data-id="${c.id}" aria-label="Hapus ${escapeHtml(c.name)}">${icon('trash', 16)}</button>
      </div>
    </li>`;
}

function renderCategories() {
  ['income', 'expense'].forEach((type) => {
    const list = DUMMY.categories.filter((c) => c.type === type);
    document.getElementById(`count-${type}`).textContent = `${list.length} kategori`;
    document.getElementById(`list-${type}`).innerHTML =
      list.map(catItemHtml).join('') || '<li class="empty-state">Belum ada kategori.</li>';
  });
}

// cat = null -> tambah; cat = objek -> edit
function openCategoryModal(cat = null) {
  const f = catForm.elements;
  catForm.reset();
  clearFormErrors(catForm);
  f.catId.value = cat ? cat.id : '';
  f.type.value = cat ? cat.type : 'expense';
  f.name.value = cat ? cat.name : '';
  f.color.value = cat ? cat.color : '#10b981';
  document.getElementById('cat-modal-title').textContent = cat ? 'Edit Kategori' : 'Tambah Kategori';
  openModal(catModal);
}

catForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = catForm.elements;
  const data = { name: f.name.value.trim(), type: f.type.value, color: f.color.value };

  // Nama wajib diisi dan tidak boleh kembar dalam tipe yang sama
  const duplicate = DUMMY.categories.some((c) =>
    c.id !== f.catId.value && c.type === data.type && c.name.toLowerCase() === data.name.toLowerCase());
  const error = !data.name ? 'Nama kategori wajib diisi.' : duplicate ? 'Nama kategori sudah dipakai.' : '';
  if (!setFieldError(f.name, error)) return;

  if (f.catId.value) {
    const cat = DUMMY.categories.find((c) => c.id === f.catId.value);
    const used = DUMMY.transactions.some((t) => t.categoryId === cat.id);
    // Tipe tidak boleh diubah jika sudah dipakai transaksi (data jadi tidak konsisten)
    if (used && cat.type !== data.type) {
      showToast('Tipe kategori yang sudah dipakai transaksi tidak bisa diubah.', 'error');
      return;
    }
    Object.assign(cat, data);
    showToast('Kategori diperbarui.', 'success');
  } else {
    DUMMY.categories.push({ id: newId('c'), ...data });
    showToast('Kategori ditambahkan.', 'success');
  }
  closeModal(catModal);
  notifyDataChanged();
});

document.querySelector('.content').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const cat = DUMMY.categories.find((c) => c.id === btn.dataset.id);

  if (btn.dataset.action === 'edit') openCategoryModal(cat);

  if (btn.dataset.action === 'delete') {
    // Sama seperti aturan database nanti: kategori yang dipakai tidak boleh dihapus
    const used = DUMMY.transactions.filter((t) => t.categoryId === cat.id).length;
    if (used) {
      showToast(`Tidak bisa dihapus: dipakai ${used} transaksi.`, 'error');
      return;
    }
    if (!confirm(`Hapus kategori "${cat.name}"?`)) return;
    DUMMY.categories.splice(DUMMY.categories.indexOf(cat), 1);
    DUMMY.budgets = DUMMY.budgets.filter((b) => b.categoryId !== cat.id);
    showToast('Kategori dihapus.', 'success');
    notifyDataChanged();
  }
});

document.getElementById('add-cat-btn').addEventListener('click', () => openCategoryModal());
document.addEventListener('data:changed', renderCategories);
renderCategories();
