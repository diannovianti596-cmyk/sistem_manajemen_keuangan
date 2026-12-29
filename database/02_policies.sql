-- =========================================================
-- 02_policies.sql — Keamanan Row Level Security (RLS)
-- Jalankan KEDUA, setelah 01_schema.sql berhasil.
--
-- Inti aturan: setiap user HANYA bisa melihat & mengubah
-- baris miliknya sendiri (user_id = id user yang sedang login).
-- Tanpa RLS, siapa pun yang punya publishable key bisa
-- membaca data semua orang.
-- =========================================================

-- ---------- 1. Aktifkan RLS ----------
alter table public.profiles     enable row level security;
alter table public.categories   enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets      enable row level security;

-- ---------- 2. Hak akses dasar ----------
-- anon = pengunjung belum login: tidak boleh apa-apa
revoke all on public.profiles, public.categories, public.transactions, public.budgets from anon;
-- authenticated = user sudah login: boleh, tapi tetap disaring policy di bawah
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.categories, public.transactions, public.budgets to authenticated;

-- ---------- 3. Policy ----------
-- (select auth.uid()) dibungkus select agar dihitung sekali per query (lebih cepat)

-- Profil: lihat & ubah milik sendiri. Dibuat otomatis oleh trigger (03), dihapus ikut akun.
create policy "profiles: lihat milik sendiri"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "profiles: ubah milik sendiri"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Kategori, transaksi, anggaran: semua aksi hanya untuk baris milik sendiri.
-- using = baris mana yang boleh dibaca/diubah/dihapus
-- with check = data baru/hasil ubah harus tetap milik sendiri
create policy "categories: milik sendiri"
  on public.categories for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "transactions: milik sendiri"
  on public.transactions for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "budgets: milik sendiri"
  on public.budgets for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
