/* =========================================================
   auth-guard.js — Penjaga halaman aplikasi.
   - Belum login  -> langsung dilempar ke login.html
   - Sudah login  -> halaman ditampilkan, data user diisi ke
                     `currentUser` (dipakai layout, dashboard, profil)

   Halaman disembunyikan dulu lewat <html class="auth-pending">
   agar isi tidak sempat terlihat sebelum login dicek.
   Butuh: supabase-client.js, utils.js. Dimuat SEBELUM layout.js.
   ========================================================= */

// Data user yang sedang login (diisi setelah sesi dicek)
const currentUser = { id: '', name: '', email: '', joinedAt: '' };

(async () => {
  const { data: { session } } = await db.auth.getSession();
  if (!session) {
    window.location.replace('login.html'); // replace: tombol Back tidak kembali ke halaman terkunci
    return;
  }

  const user = session.user;
  Object.assign(currentUser, {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.email.split('@')[0],
    joinedAt: user.created_at.slice(0, 10),
  });

  // Tunggu semua script halaman (layout.js, dll.) selesai dimuat
  if (document.readyState === 'loading') {
    await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }
  document.documentElement.classList.remove('auth-pending');
  renderUserInfo();

  // Ambil data keuangan (store.js) + nama terbaru dari tabel profiles, bersamaan
  const [, { data: profile }] = await Promise.all([
    loadStore().catch((err) => showToast(`Gagal memuat data: ${dbErrorMessage(err)}`, 'error')),
    db.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
  ]);
  if (profile?.full_name && profile.full_name !== currentUser.name) {
    currentUser.name = profile.full_name;
    renderUserInfo();
    notifyDataChanged();
  }
})().catch((err) => {
  console.error(err);
  document.documentElement.classList.remove('auth-pending');
  showToast('Gagal memeriksa login. Periksa koneksi internet lalu muat ulang.', 'error');
});

db.auth.onAuthStateChange((event) => {
  // Logout (juga dari tab lain) -> kembali ke login
  if (event === 'SIGNED_OUT') window.location.replace('login.html');
  // Datang dari link "lupa password" di email -> arahkan buat password baru
  if (event === 'PASSWORD_RECOVERY') showToast('Silakan buat password baru di form "Ganti Password".');
});
