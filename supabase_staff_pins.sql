-- Tambah kolom PIN unik per karyawan (jsonb map: { "Nama Karyawan": "1234" })
ALTER TABLE public.stores
  ADD COLUMN IF NOT EXISTS staff_pins jsonb NOT NULL DEFAULT '{}'::jsonb;
