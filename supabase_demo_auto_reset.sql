-- Kolom penanda tanggal reset harian akun demo (zona Asia/Jakarta YYYY-MM-DD)
ALTER TABLE public.stores
  ADD COLUMN IF NOT EXISTS demo_last_reset_date text;
