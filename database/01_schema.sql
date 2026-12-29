-- =========================================================
-- 01_schema.sql — Membuat tabel FinTrack
-- Jalankan PERTAMA di Supabase: SQL Editor -> New query -> Run
-- =========================================================

-- ---------- 1. profiles: data tambahan pengguna ----------
-- id sama dengan id akun di auth.users (tabel login bawaan Supabase)
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 60),
  created_at  timestamptz not null default now()
);

-- ---------- 2. categories: kategori pemasukan/pengeluaran ----------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(trim(name)) between 1 and 40),
  type        text not null check (type in ('income', 'expense')),
  color       text not null default '#10b981' check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at  timestamptz not null default now(),
  -- dipakai foreign key di bawah: memastikan kategori milik user yang sama & tipenya cocok
  unique (id, user_id, type)
);

-- Nama kategori tidak boleh kembar per user per tipe (tanpa beda huruf besar/kecil)
create unique index categories_unique_name
  on public.categories (user_id, type, lower(name));

-- ---------- 3. transactions: pemasukan & pengeluaran ----------
create table public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id  uuid not null,
  type         text not null check (type in ('income', 'expense')),
  amount       numeric(14, 2) not null check (amount > 0),   -- numeric: uang tanpa error pembulatan
  date         date not null default current_date,
  note         text not null default '' check (char_length(note) <= 100),
  created_at   timestamptz not null default now(),
  -- Kategori harus milik user yang sama DAN tipenya sama dengan transaksi.
  -- Default (no action) = kategori yang masih dipakai transaksi TIDAK bisa dihapus.
  foreign key (category_id, user_id, type)
    references public.categories (id, user_id, type)
);

-- Index agar daftar transaksi per user (urut tanggal) cepat dimuat
create index transactions_user_date_idx on public.transactions (user_id, date desc);
create index transactions_category_idx  on public.transactions (category_id);

-- ---------- 4. budgets: anggaran bulanan per kategori ----------
create table public.budgets (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id  uuid not null,
  -- selalu 'expense': anggaran hanya untuk kategori pengeluaran (dicek lewat foreign key)
  type         text not null default 'expense' check (type = 'expense'),
  month        date not null check (extract(day from month) = 1),  -- selalu tanggal 1, mis. 2026-12-01
  amount       numeric(14, 2) not null check (amount > 0),
  created_at   timestamptz not null default now(),
  unique (user_id, category_id, month),                -- 1 kategori = 1 anggaran per bulan
  foreign key (category_id, user_id, type)
    references public.categories (id, user_id, type) on delete cascade
);

create index budgets_category_idx on public.budgets (category_id);
