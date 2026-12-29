/* =========================================================
   dummy-data.js — DATA PALSU untuk tahap desain.
   shortcut: data hanya disimpan di memori browser dan kembali
   ke awal setiap halaman di-refresh. Diganti query Supabase
   mulai Tahap 6, lalu file ini dihapus.
   ========================================================= */

const DUMMY = (() => {
  const today = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  // Kategori: type = 'income' (pemasukan) atau 'expense' (pengeluaran)
  const categories = [
    { id: 'c1', name: 'Gaji', type: 'income', color: '#10b981' },
    { id: 'c2', name: 'Freelance', type: 'income', color: '#14b8a6' },
    { id: 'c3', name: 'Investasi', type: 'income', color: '#0ea5e9' },
    { id: 'c4', name: 'Makan & Minum', type: 'expense', color: '#f97316' },
    { id: 'c5', name: 'Transportasi', type: 'expense', color: '#6366f1' },
    { id: 'c6', name: 'Belanja', type: 'expense', color: '#ec4899' },
    { id: 'c7', name: 'Tagihan', type: 'expense', color: '#ef4444' },
    { id: 'c8', name: 'Hiburan', type: 'expense', color: '#a855f7' },
    { id: 'c9', name: 'Kesehatan', type: 'expense', color: '#22c55e' },
  ];

  // Pola transaksi tiap bulan: [tanggal, id kategori, jumlah, catatan]
  const template = [
    [1, 'c1', 8500000, 'Gaji bulanan'],
    [3, 'c7', 450000, 'Listrik & air'],
    [3, 'c7', 350000, 'Internet rumah'],
    [5, 'c4', 120000, 'Makan siang kantor'],
    [8, 'c5', 200000, 'Bensin motor'],
    [10, 'c6', 650000, 'Belanja bulanan'],
    [12, 'c4', 85000, 'Kopi & camilan'],
    [15, 'c2', 1500000, 'Proyek desain web'],
    [18, 'c8', 150000, 'Nonton bioskop'],
    [20, 'c4', 240000, 'Makan malam keluarga'],
    [22, 'c5', 75000, 'Ojek online'],
    [24, 'c3', 400000, 'Dividen reksa dana'],
    [25, 'c9', 180000, 'Vitamin & obat'],
    [27, 'c6', 400000, 'Pakaian'],
  ];

  // Buat transaksi untuk 6 bulan terakhir
  const transactions = [];
  let seq = 0;
  for (let k = 5; k >= 0; k--) {
    template.forEach(([day, categoryId, amount, note], i) => {
      if (categoryId === 'c2' && k % 2 === 1) return; // freelance tidak tiap bulan
      if (categoryId === 'c3' && k % 3 !== 0) return; // dividen tiap 3 bulan
      const date = new Date(today.getFullYear(), today.getMonth() - k, day);
      if (date > today) return; // jangan buat transaksi di masa depan
      const variation = categoryId === 'c1' ? 1 : 1 + ((((k * 7 + i * 3) % 5) - 2) * 0.06);
      const category = categories.find((c) => c.id === categoryId);
      transactions.push({
        id: `t${++seq}`,
        type: category.type,
        categoryId,
        amount: Math.round((amount * variation) / 1000) * 1000,
        date: iso(date),
        note,
      });
    });
  }
  transactions.sort((a, b) => b.date.localeCompare(a.date)); // terbaru di atas

  const thisMonth = iso(today).slice(0, 7); // format 'YYYY-MM'
  const prevMonth = iso(new Date(today.getFullYear(), today.getMonth() - 1, 1)).slice(0, 7);

  // Anggaran: batas pengeluaran per kategori per bulan
  const budgets = [
    { id: 'b1', categoryId: 'c4', month: thisMonth, amount: 500000 },
    { id: 'b2', categoryId: 'c5', month: thisMonth, amount: 350000 },
    { id: 'b3', categoryId: 'c6', month: thisMonth, amount: 1200000 },
    { id: 'b4', categoryId: 'c7', month: thisMonth, amount: 900000 },
    { id: 'b5', categoryId: 'c8', month: thisMonth, amount: 140000 },
    { id: 'b6', categoryId: 'c4', month: prevMonth, amount: 500000 },
    { id: 'b7', categoryId: 'c6', month: prevMonth, amount: 1000000 },
  ];

  // Data user sudah asli: lihat currentUser di core/auth-guard.js
  const notifications = [
    { text: 'Anggaran Hiburan bulan ini sudah melebihi batas.', time: '2 jam lalu', unread: true },
    { text: 'Anggaran Makan & Minum hampir habis.', time: 'Kemarin', unread: true },
    { text: 'Gaji bulan ini sudah tercatat.', time: '3 hari lalu', unread: false },
  ];

  return { categories, transactions, budgets, notifications };
})();

/* ---------- Fungsi bantu data ---------- */

// Membuat id unik sederhana, misal newId('t') -> 't1735...'
function newId(prefix) {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

// Cari kategori berdasarkan id
function getCategory(id) {
  return (
    DUMMY.categories.find((c) => c.id === id) || { id: '', name: 'Tanpa kategori', color: '#94a3b8', type: 'expense' }
  );
}

// Hitung pemakaian anggaran untuk satu bulan ('YYYY-MM')
function getBudgetUsage(monthKey) {
  return DUMMY.budgets
    .filter((b) => b.month === monthKey)
    .map((b) => {
      const used = DUMMY.transactions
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
