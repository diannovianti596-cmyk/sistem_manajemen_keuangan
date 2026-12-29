/* =========================================================
   register.js — Daftar akun baru (Supabase Auth).
   Nama dikirim sebagai full_name -> trigger database
   (03_triggers.sql) membuat profil + kategori default.
   ========================================================= */

const registerForm = document.getElementById('register-form');

// Sudah login? Langsung ke dashboard
db.auth.getSession().then(({ data }) => {
  if (data.session) window.location.replace('dashboard.html');
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { name, email, password, confirm } = registerForm.elements;

  const valid = [
    setFieldError(name, name.value.trim().length >= 2 ? '' : 'Nama minimal 2 karakter.'),
    setFieldError(email, isValidEmail(email.value.trim()) ? '' : 'Masukkan email yang valid.'),
    setFieldError(password, password.value.length >= 6 ? '' : 'Password minimal 6 karakter.'),
    setFieldError(confirm, confirm.value === password.value && confirm.value ? '' : 'Password tidak sama.'),
  ].every(Boolean);
  if (!valid) return;

  const button = registerForm.querySelector('button[type="submit"]');
  setLoading(button, true, 'Mendaftar...');
  const { data, error } = await db.auth.signUp({
    email: email.value.trim(),
    password: password.value,
    options: {
      data: { full_name: name.value.trim() },                              // dibaca trigger database
      emailRedirectTo: new URL('login.html', window.location.href).href,   // tujuan link konfirmasi email
    },
  });
  setLoading(button, false);

  if (error) {
    showFormAlert(authErrorMessage(error));
    return;
  }

  // Konfirmasi email MATI -> langsung dapat sesi login
  if (data.session) {
    window.location.replace('dashboard.html');
    return;
  }
  // Konfirmasi email NYALA -> user harus klik link di email dulu
  showFormAlert(`Pendaftaran berhasil! Cek email ${email.value.trim()} dan klik link konfirmasi, lalu masuk.`, 'success');
  registerForm.reset();
});
