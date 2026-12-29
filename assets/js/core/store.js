/* =========================================================
   store.js — Data keuangan user yang login, dari Supabase.
   Menggantikan dummy-data.js. Setiap user hanya mendapat
   datanya sendiri (dijamin RLS di database).

   - STORE           : salinan data di memori untuk ditampilkan
   - loadStore()     : ambil semua data (dipanggil auth-guard.js)
   - save.../delete...: simpan ke database, lalu perbarui STORE
   Setelah data berubah, event 'data:changed' memicu render ulang.
   Butuh: supabase-client.js, utils.js.
   ========================================================= */

const STORE = { categories: [], transactions: [], budgets: [] };

/* ---------- Ubah baris database (snake_case) -> objek JS ---------- */
const CAT_COLS = 'id, name, type, color';
const TX_COLS = 'id, type, category_id, amount, date, note';
const BUDGET_COLS = 'id, category_id, month, amount';

const toCategory = (r) => ({ id: r.id, name: r.name, type: r.type, color: r.color });
const toTransaction = (r) => ({
  id: r.id, type: r.type, categoryId: r.category_id, amount: Number(r.amount), date: r.date, note: r.note,
});
const toBudget = (r) => ({
  id: r.id, categoryId: r.category_id, month: r.month.slice(0, 7), amount: Number(r.amount), // '2026-12-01' -> '2026-12'
});

/* ---------- Ambil data ---------- */
// Supabase membatasi 1000 baris per permintaan -> ambil bertahap sampai habis
async function fetchAll(table, columns, orderColumn, ascending) {
  const rows = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await db
      .from(table)
      .select(columns)
      .order(orderColumn, { ascending })
      .order('id') // urutan tetap agar halaman data tidak tumpang tindih
      .range(from, from + size - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < size) return rows;
  }
}

async function loadStore() {
  const [categories, transactions, budgets] = await Promise.all([
    fetchAll('categories', CAT_COLS, 'created_at', true),
    fetchAll('transactions', TX_COLS, 'date', false),
    fetchAll('budgets', BUDGET_COLS, 'month', false),
  ]);
  STORE.categories = categories.map(toCategory);
  STORE.transactions = transactions.map(toTransaction);
  STORE.budgets = budgets.map(toBudget);
  notifyDataChanged();
}

/* ---------- Simpan & hapus (umum) ---------- */
// id kosong = tambah baru, id terisi = ubah
async function saveRow(table, row, id, columns, toObject, list) {
  const query = id ? db.from(table).update(row).eq('id', id) : db.from(table).insert(row);
  const { data, error } = await query.select(columns).single();
  if (error) throw error;
  const item = toObject(data);
  const index = list.findIndex((x) => x.id === item.id);
  if (index >= 0) list[index] = item;
  else list.push(item);
  return item;
}

async function deleteRow(table, id, listName) {
  const { error } = await db.from(table).delete().eq('id', id);
  if (error) throw error;
  STORE[listName] = STORE[listName].filter((x) => x.id !== id);
}

/* ---------- Transaksi ---------- */
async function saveTransaction(d, id = '') {
  await saveRow('transactions',
    { type: d.type, category_id: d.categoryId, amount: d.amount, date: d.date, note: d.note },
    id, TX_COLS, toTransaction, STORE.transactions);
  STORE.transactions.sort((a, b) => b.date.localeCompare(a.date)); // terbaru di atas
  notifyDataChanged();
}
async function deleteTransaction(id) {
  await deleteRow('transactions', id, 'transactions');
  notifyDataChanged();
}

/* ---------- Kategori ---------- */
async function saveCategory(d, id = '') {
  await saveRow('categories', { name: d.name, type: d.type, color: d.color }, id, CAT_COLS, toCategory, STORE.categories);
  notifyDataChanged();
}
async function deleteCategory(id) {
  await deleteRow('categories', id, 'categories');
  STORE.budgets = STORE.budgets.filter((b) => b.categoryId !== id); // database ikut menghapus anggarannya
  notifyDataChanged();
}

/* ---------- Anggaran ---------- */
async function saveBudget(d, id = '') {
  await saveRow('budgets', { category_id: d.categoryId, month: `${d.month}-01`, amount: d.amount },
    id, BUDGET_COLS, toBudget, STORE.budgets);
  notifyDataChanged();
}
async function deleteBudget(id) {
  await deleteRow('budgets', id, 'budgets');
  notifyDataChanged();
}

/* ---------- Pesan error database -> bahasa Indonesia ---------- */
function dbErrorMessage(error) {
  if (error?.code === '23503') return 'Data ini masih dipakai data lain (mis. kategori yang punya transaksi).';
  if (error?.code === '23505') return 'Data yang sama sudah ada.';
  if (error?.code === '23514') return 'Data tidak valid. Periksa kembali isian Anda.';
  if (String(error?.message).includes('Failed to fetch')) return 'Tidak bisa terhubung ke server. Periksa internet Anda.';
  return error?.message || 'Terjadi kesalahan. Coba lagi.';
}

/* ---------- Fungsi bantu data ---------- */
function getCategory(id) {
  return STORE.categories.find((c) => c.id === id) || { id: '', name: 'Tanpa kategori', color: '#94a3b8', type: 'expense' };
}

// Pemakaian anggaran untuk satu bulan ('YYYY-MM')
function getBudgetUsage(monthKey) {
  return STORE.budgets
    .filter((b) => b.month === monthKey)
    .map((b) => {
      const used = STORE.transactions
        .filter((t) => t.type === 'expense' && t.categoryId === b.categoryId && t.date.startsWith(monthKey))
        .reduce((sum, t) => sum + t.amount, 0);
      return {
        ...b,
        category: getCategory(b.categoryId),
        used,
        remaining: b.amount - used,
        percent: b.amount ? Math.round((used / b.amount) * 100) : 0,
      };
    });
}
