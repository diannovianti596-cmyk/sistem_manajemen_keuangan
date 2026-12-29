/* =========================================================
   categories.js — Manajemen kategori pemasukan & pengeluaran:
   tampil, tambah, edit, hapus.
   ========================================================= */

const catModal = document.getElementById('cat-modal');
const catForm = document.getElementById('cat-form');

function catItemHtml(c) {
  const used = STORE.transactions.filter((t) => t.categoryId === c.id).length;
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
    const list = STORE.categories.filter((c) => c.type === type);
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

catForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = catForm.elements;
  const data = { name: f.name.value.trim(), type: f.type.value, color: f.color.value };

  // Nama wajib diisi dan tidak boleh kembar dalam tipe yang sama
  const duplicate = STORE.categories.some((c) =>
    c.id !== f.catId.value && c.type === data.type && c.name.toLowerCase() === data.name.toLowerCase());
  const error = !data.name ? 'Nama kategori wajib diisi.' : duplicate ? 'Nama kategori sudah dipakai.' : '';
  if (!setFieldError(f.name, error)) return;

  const id = f.catId.value;
  if (id) {
    const cat = STORE.categories.find((c) => c.id === id);
    const used = STORE.transactions.some((t) => t.categoryId === id) || STORE.budgets.some((b) => b.categoryId === id);
    // Tipe tidak boleh diubah jika sudah dipakai transaksi/anggaran (database juga menolak)
    if (used && cat.type !== data.type) {
      showToast('Tipe kategori yang sudah dipakai transaksi atau anggaran tidak bisa diubah.', 'error');
      return;
    }
  }

  const button = catForm.querySelector('button[type="submit"]');
  setLoading(button, true, 'Menyimpan...');
  try {
    await saveCategory(data, id);
    closeModal(catModal);
    showToast(id ? 'Kategori diperbarui.' : 'Kategori ditambahkan.', 'success');
  } catch (err) {
    showToast(err.code === '23505' ? 'Nama kategori sudah dipakai.' : dbErrorMessage(err), 'error');
  } finally {
    setLoading(button, false);
  }
});

document.querySelector('.content').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const cat = STORE.categories.find((c) => c.id === btn.dataset.id);

  if (btn.dataset.action === 'edit') openCategoryModal(cat);

  if (btn.dataset.action === 'delete') {
    // Sama seperti aturan database: kategori yang dipakai transaksi tidak boleh dihapus
    const used = STORE.transactions.filter((t) => t.categoryId === cat.id).length;
    if (used) {
      showToast(`Tidak bisa dihapus: dipakai ${used} transaksi.`, 'error');
      return;
    }
    if (!confirm(`Hapus kategori "${cat.name}"? Anggaran kategori ini juga ikut terhapus.`)) return;
    btn.disabled = true;
    try {
      await deleteCategory(cat.id);
      showToast('Kategori dihapus.', 'success');
    } catch (err) {
      btn.disabled = false;
      showToast(dbErrorMessage(err), 'error');
    }
  }
});

document.getElementById('add-cat-btn').addEventListener('click', () => openCategoryModal());
document.addEventListener('data:changed', renderCategories);
renderCategories();
