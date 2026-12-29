# FinTrack – Personal Finance Tracker

Aplikasi web untuk mengelola keuangan pribadi: pemasukan, pengeluaran, kategori, anggaran bulanan, laporan, dan ekspor PDF/Excel.

## Teknologi
- HTML, CSS, JavaScript (tanpa framework, tanpa build tool)
- Supabase (PostgreSQL + Auth)
- Chart.js, jsPDF, SheetJS (via CDN)
- GitHub + Vercel (deployment)

## Struktur Folder
```
index.html          Landing page
pages/              login, register, dashboard, income, expense, transactions,
                    categories, budgets, reports, profile
assets/css/         base.css, components.css, layout.css, auth.css, pages.css
assets/js/config/   Konfigurasi + koneksi Supabase
assets/js/core/     Kode bersama semua halaman (layout, utils)
assets/js/data/     dummy-data.js — data palsu sementara (dihapus setelah Supabase)
assets/js/pages/    Logika per halaman (nama sama dengan file HTML)
assets/img/         Logo dan gambar
assets/icons/       Ikon SVG
database/           File SQL untuk Supabase
```

## Menjalankan di Komputer
1. Buka folder ini di VS Code.
2. Klik kanan `index.html` → **Open with Live Server**.

## Progres
- [x] Tahap 1 — Struktur folder + desain dasar
- [x] Desain UI/UX semua halaman dengan data dummy
- [x] Tahap 2 — Database Supabase
- [x] Tahap 3 — Login & register (Supabase Auth)
- [ ] Tahap 4 — GitHub + Vercel
- [ ] Tahap 5 — Layout aplikasi + dashboard
- [ ] Tahap 6 — Kategori
- [ ] Tahap 7 — Transaksi
- [ ] Tahap 8 — Riwayat transaksi
- [ ] Tahap 9 — Isi dashboard
- [ ] Tahap 10 — Anggaran bulanan
- [ ] Tahap 11 — Grafik & laporan
- [ ] Tahap 12 — Ekspor PDF & Excel
- [ ] Tahap 13 — Profil
- [ ] Tahap 14 — Testing & polishing
