/* =========================================================
   login.js — Masuk dengan email & password (Supabase Auth),
   plus kirim link "lupa password".
   ========================================================= */

const loginForm = document.getElementById('login-form');

// Sudah login? Langsung ke dashboard
db.auth.getSession().then(({ data }) => {
  if (data.session) window.location.replace('dashboard.html');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { email, password } = loginForm.elements;

  const valid = [
    setFieldError(email, isValidEmail(email.value.trim()) ? '' : 'Masukkan email yang valid.'),
    setFieldError(password, password.value ? '' : 'Password wajib diisi.'),
  ].every(Boolean);
  if (!valid) return;

  const button = loginForm.querySelector('button[type="submit"]');
  setLoading(button, true, 'Masuk...');
  const { error } = await db.auth.signInWithPassword({
    email: email.value.trim(),
    password: password.value,
  });

  if (error) {
    setLoading(button, false);
    showFormAlert(authErrorMessage(error));
    return;
  }
  window.location.replace('dashboard.html');
});

// Lupa password: kirim email berisi link ke halaman Profil untuk membuat password baru
document.getElementById('forgot-link').addEventListener('click', async (e) => {
  e.preventDefault();
  const email = loginForm.elements.email;
  if (!setFieldError(email, isValidEmail(email.value.trim()) ? '' : 'Isi email Anda dulu, lalu klik "Lupa password?" lagi.')) return;

  const { error } = await db.auth.resetPasswordForEmail(email.value.trim(), {
    redirectTo: new URL('profile.html', window.location.href).href,
  });
  showFormAlert(
    error ? authErrorMessage(error) : `Jika email terdaftar, link reset password sudah dikirim ke ${email.value.trim()}.`,
    error ? 'error' : 'success',
  );
});
