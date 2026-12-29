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
assets/js/core/     store.js — ambil/simpan data keuangan ke Supabase
assets/js/pages/    Logika per halaman (nama sama dengan file HTML)
assets/img/         Logo dan gambar
assets/icons/       Ikon SVG
database/           File SQL untuk Supabase
```

## Website
https://fintrack-bice-zeta.vercel.app

## Menjalankan di Komputer
1. Buka folder ini di VS Code.
2. Klik kanan `index.html` → **Open with Live Server**.

## Progres
- [x] Tahap 1 — Struktur folder + desain dasar
- [x] Desain UI/UX semua halaman dengan data dummy
- [x] Tahap 2 — Database Supabase
- [x] Tahap 3 — Login & register (Supabase Auth)
- [x] Tahap 4 — GitHub + Vercel
- [x] Tahap 5 — Layout aplikasi + dashboard
- [x] Tahap 6 — Kategori
- [x] Tahap 7 — Transaksi
- [x] Tahap 8 — Riwayat transaksi
- [x] Tahap 9 — Isi dashboard
- [x] Tahap 10 — Anggaran bulanan
- [x] Tahap 11 — Grafik & laporan
- [ ] Tahap 12 — Ekspor PDF & Excel
- [x] Tahap 13 — Profil
- [ ] Tahap 14 — Testing & polishing
