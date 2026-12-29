-- =========================================================
-- 03_triggers.sql — Otomatisasi saat user baru mendaftar
-- Jalankan KETIGA, setelah 02_policies.sql berhasil.
--
-- Saat ada akun baru di auth.users, database otomatis:
--   1. membuat baris profil (nama dari form register)
--   2. membuat kategori default agar user langsung bisa mencatat
-- =========================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer          -- berjalan dengan hak pemilik fungsi (melewati RLS), hanya untuk insert di bawah
set search_path = ''      -- wajib untuk security definer: cegah pemanggilan tabel palsu
as $$
begin
  -- 1. Profil. full_name dikirim dari form register lewat options.data.full_name
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 60));

  -- 2. Kategori default
  insert into public.categories (user_id, name, type, color) values
    (new.id, 'Gaji',          'income',  '#10b981'),
    (new.id, 'Freelance',     'income',  '#14b8a6'),
    (new.id, 'Investasi',     'income',  '#0ea5e9'),
    (new.id, 'Lainnya',       'income',  '#64748b'),
    (new.id, 'Makan & Minum', 'expense', '#f97316'),
    (new.id, 'Transportasi',  'expense', '#6366f1'),
    (new.id, 'Belanja',       'expense', '#ec4899'),
    (new.id, 'Tagihan',       'expense', '#ef4444'),
    (new.id, 'Hiburan',       'expense', '#a855f7'),
    (new.id, 'Kesehatan',     'expense', '#22c55e'),
    (new.id, 'Lainnya',       'expense', '#94a3b8');

  return new;
end;
$$;

-- Fungsi ini hanya untuk trigger, jangan bisa dipanggil langsung lewat API
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Pasang trigger: jalankan fungsi di atas setiap ada user baru
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
