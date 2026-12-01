-- Tambah kolom jenis usaha fleksibel ('fnb' atau 'retail') pada tabel stores
ALTER TABLE public.stores
  ADD COLUMN IF NOT EXISTS business_mode text NOT NULL DEFAULT 'fnb';
