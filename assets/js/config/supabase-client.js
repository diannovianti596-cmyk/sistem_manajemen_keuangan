/* =========================================================
   supabase-client.js — Membuat satu koneksi Supabase
   yang dipakai semua halaman lewat variabel `db`.

   Urutan script di HTML:
   1. <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   2. supabase-config.js
   3. supabase-client.js  (file ini)
   ========================================================= */

// window.supabase = library dari CDN; db = koneksi ke project kita
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
