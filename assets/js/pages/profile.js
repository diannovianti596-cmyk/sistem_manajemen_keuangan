/* =========================================================
   profile.js — Halaman profil: tampil data akun asli,
   ubah nama (tabel profiles), ganti password (Supabase Auth).
   Statistik transaksi/kategori masih dari data dummy (Tahap 6).
   ========================================================= */

const profileForm = document.getElementById('profile-form');
const passwordForm = document.getElementById('password-form');

function renderProfile() {
  document.getElementById('profile-avatar').textContent = initials(currentUser.name || '?');
  document.getElementById('profile-name').textContent = currentUser.name;
  document.getElementById('profile-email').textContent = currentUser.email;
  document.getElementById('profile-joined').textContent = currentUser.joinedAt ? `Bergabung ${formatDate(currentUser.joinedAt)}` : '';
  document.getElementById('stat-tx').textContent = DUMMY.transactions.length;
  document.getElementById('stat-cat').textContent = DUMMY.categories.length;
  // Jangan timpa nama yang sedang diketik user
  if (document.activeElement !== profileForm.elements.name) profileForm.elements.name.value = currentUser.name;
  profileForm.elements.email.value = currentUser.email;
}

profileForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = profileForm.elements.name;
  const name = input.value.trim();
  if (!setFieldError(input, name.length >= 2 ? '' : 'Nama minimal 2 karakter.')) return;

  const button = profileForm.querySelector('button[type="submit"]');
  setLoading(button, true, 'Menyimpan...');
  const { error } = await db.from('profiles').update({ full_name: name }).eq('id', currentUser.id);
  setLoading(button, false);

  if (error) {
    showToast(`Gagal menyimpan: ${error.message}`, 'error');
    return;
  }
  currentUser.name = name;
  renderUserInfo();
  renderProfile();
  showToast('Profil berhasil disimpan.', 'success');
});

passwordForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = passwordForm.elements;
  const valid = [
    setFieldError(f.password, f.password.value.length >= 6 ? '' : 'Password minimal 6 karakter.'),
    setFieldError(f.confirm, f.confirm.value === f.password.value ? '' : 'Password tidak sama.'),
  ].every(Boolean);
  if (!valid) return;

  const button = passwordForm.querySelector('button[type="submit"]');
  setLoading(button, true, 'Menyimpan...');
  const { error } = await db.auth.updateUser({ password: f.password.value });
  setLoading(button, false);

  if (error) {
    showToast(authErrorMessage(error), 'error');
    return;
  }
  passwordForm.reset();
  showToast('Password berhasil diganti.', 'success');
});

document.addEventListener('data:changed', renderProfile);
renderProfile();
