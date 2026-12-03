"use client";

import React, { useId, useState } from "react";
import {
  X,
  Camera,
  Sparkles,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";
import { Category, Menu } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { compressImageFile } from "@/lib/image-compression";
import type { ScannedMenuItem } from "@/app/api/admin/ai-menu-scan/route";

interface DraftMenuRow extends ScannedMenuItem {
  id: string;
  selected: boolean;
  imageUrl: string | null;
  isAutoCropped: boolean;
}

interface MenuScanModalProps {
  storeId: string;
  categories: Category[];
  onClose: () => void;
  onSaved: (newMenus: Menu[], newCategories: Category[]) => void;
}

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

async function prepareImageForScan(
  file: File
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak dapat dibaca."));
      img.onload = () => {
        const maxDim = 1600;
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && file.size <= 1.5 * 1024 * 1024) {
          resolve({
            base64: dataUrl,
            mimeType: file.type || "image/jpeg",
            previewUrl: dataUrl,
          });
          return;
        }

        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({
            base64: dataUrl,
            mimeType: file.type || "image/jpeg",
            previewUrl: dataUrl,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve({
          base64: compressedUrl,
          mimeType: "image/jpeg",
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

async function cropImageFromBox(
  sourceDataUrl: string,
  box: [number, number, number, number]
): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve(null);
    img.onload = () => {
      const [ymin, xmin, ymax, xmax] = box;
      const sx = Math.max(0, Math.floor((xmin / 1000) * img.width));
      const sy = Math.max(0, Math.floor((ymin / 1000) * img.height));
      const sw = Math.max(1, Math.min(img.width - sx, Math.ceil(((xmax - xmin) / 1000) * img.width)));
      const sh = Math.max(1, Math.min(img.height - sy, Math.ceil(((ymax - ymin) / 1000) * img.height)));

      if (sw < 16 || sh < 16) {
        resolve(null);
        return;
      }

      const maxOut = 600;
      const scale = Math.min(1, maxOut / Math.max(sw, sh));
      const dw = Math.max(1, Math.round(sw * scale));
      const dh = Math.max(1, Math.round(sh * scale));

      const canvas = document.createElement("canvas");
      canvas.width = dw;
      canvas.height = dh;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.src = sourceDataUrl;
  });
}

async function readAndCompressItemPhoto(file: File): Promise<string> {
  const compressed = await compressImageFile(file, {
    maxWidth: 800,
    maxHeight: 800,
    targetMaxBytes: 180 * 1024,
  });

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(compressed);
  });
}

async function uploadDataUrlToStoreAssets(
  supabase: ReturnType<typeof createClient>,
  storeId: string,
  dataUrl: string,
  itemName: string
): Promise<string> {
  const res = await fetch(dataUrl);
  if (!res.ok) {
    throw new Error(
      `Gagal memproses foto untuk menu "${itemName || "tanpa nama"}".`
    );
  }
  const blob = await res.blob();
  const filePath = `${storeId}/menus/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("store-assets")
    .upload(filePath, blob, {
      contentType: "image/jpeg",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(
      `Gagal mengunggah foto menu "${itemName || "tanpa nama"}" ke store-assets: ${uploadError.message}`
    );
  }

  const { data: publicUrlData } = supabase.storage
    .from("store-assets")
    .getPublicUrl(filePath);

  if (!publicUrlData?.publicUrl) {
    throw new Error(
      `URL publik foto untuk menu "${itemName || "tanpa nama"}" tidak tersedia.`
    );
  }

  return publicUrlData.publicUrl;
}

export function MenuScanModal({
  storeId,
  categories,
  onClose,
  onSaved,
}: MenuScanModalProps) {
  const datalistId = useId();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");

  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftMenuRow[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError("Format file tidak valid. Gunakan gambar JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    setError(null);
    setInfoMessage(null);
    try {
      const prepared = await prepareImageForScan(file);
      setPreviewUrl(prepared.previewUrl);
      setImageBase64(prepared.base64);
      setMimeType(prepared.mimeType);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memproses foto.");
    }
  };

  const handleExtract = async () => {
    if (!imageBase64) {
      setError("Pilih atau ambil foto daftar menu terlebih dahulu.");
      return;
    }

    setScanning(true);
    setError(null);
    setInfoMessage(null);

    try {
      const res = await fetch("/api/admin/ai-menu-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          existingCategories: categories.map((c) => c.name),
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        items?: ScannedMenuItem[];
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(data?.error || "Gagal mengekstrak menu dari foto.");
      }

      const items = data?.items || [];
      if (items.length === 0) {
        setInfoMessage(
          "Tidak ada item menu yang terbaca dari foto. Anda dapat mencoba foto lain yang lebih jelas atau menambah baris secara manual."
        );
        return;
      }

      const croppedRows = await Promise.all(
        items.map(async (item, idx) => {
          let croppedUrl: string | null = null;
          if (previewUrl && item.image_box) {
            croppedUrl = await cropImageFromBox(previewUrl, item.image_box);
          }
          return {
            ...item,
            id: `${Date.now()}-${idx}`,
            selected: true,
            imageUrl: croppedUrl,
            isAutoCropped: Boolean(croppedUrl),
          };
        })
      );

      setDrafts(croppedRows);
      setInfoMessage(
        `${items.length} menu berhasil diekstrak. Silakan periksa detail & hasil crop foto sebelum disimpan.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memindai foto menu."
      );
    } finally {
      setScanning(false);
    }
  };

  const addManualRow = () => {
    setDrafts((prev) => [
      ...prev,
      {
        id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        selected: true,
        name: "",
        price: 0,
        category: categories[0]?.name || "Umum",
        description: "",
        image_box: null,
        imageUrl: null,
        isAutoCropped: false,
      },
    ]);
  };

  const updateRow = <K extends keyof DraftMenuRow>(
    id: string,
    field: K,
    value: DraftMenuRow[K]
  ) => {
    setDrafts((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleRowPhotoReplace = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setError("Format foto item tidak valid. Gunakan JPG, PNG, atau WEBP.");
      e.target.value = "";
      return;
    }

    setError(null);
    try {
      const compressedDataUrl = await readAndCompressItemPhoto(file);
      setDrafts((prev) =>
        prev.map((row) =>
          row.id === id
            ? { ...row, imageUrl: compressedDataUrl, isAutoCropped: false }
            : row
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengganti foto item."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleRowPhotoRemove = (id: string) => {
    setDrafts((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, imageUrl: null, isAutoCropped: false } : row
      )
    );
  };

  const removeRow = (id: string) => {
    setDrafts((prev) => prev.filter((row) => row.id !== id));
  };

  const selectedCount = drafts.filter((d) => d.selected).length;

  const handleSaveSelected = async () => {
    const selectedRows = drafts.filter((d) => d.selected);
    if (selectedRows.length === 0) {
      setError("Pilih minimal 1 baris menu untuk disimpan.");
      return;
    }

    const invalidRow = selectedRows.find(
      (r) => !r.name.trim() || Number.isNaN(Number(r.price)) || Number(r.price) < 0
    );
    if (invalidRow) {
      setError(
        "Pastikan semua menu terpilih memiliki nama dan harga yang valid (minimal 0)."
      );
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();

      // Map existing categories by lowercase name
      const categoryMap = new Map<string, Category>(
        categories.map((c) => [c.name.trim().toLowerCase(), c])
      );

      // Identify new category names to create
      const missingCategoryNames: string[] = [];
      for (const row of selectedRows) {
        const catName = row.category.trim();
        if (!catName) continue;
        const key = catName.toLowerCase();
        if (
          !categoryMap.has(key) &&
          !missingCategoryNames.some((n) => n.toLowerCase() === key)
        ) {
          missingCategoryNames.push(catName);
        }
      }

      const newlyCreatedCategories: Category[] = [];
      if (missingCategoryNames.length > 0) {
        const baseOrder = categories.length;
        const catPayloads = missingCategoryNames.map((name, idx) => ({
          store_id: storeId,
          name,
          sort_order: baseOrder + idx,
          image_url: null,
        }));

        const { data: createdCats, error: catError } = await supabase
          .from("categories")
          .insert(catPayloads)
          .select("*");

        if (catError) throw catError;

        for (const cat of (createdCats as Category[]) || []) {
          categoryMap.set(cat.name.trim().toLowerCase(), cat);
          newlyCreatedCategories.push(cat);
        }
      }

      // Upload any cropped/manual data URLs to Supabase Storage bucket 'store-assets'
      const resolvedImageUrls = await Promise.all(
        selectedRows.map(async (row) => {
          if (!row.imageUrl) return null;
          if (row.imageUrl.startsWith("data:image/")) {
            return uploadDataUrlToStoreAssets(
              supabase,
              storeId,
              row.imageUrl,
              row.name.trim()
            );
          }
          return row.imageUrl;
        })
      );

      const menuPayloads = selectedRows.map((row, index) => {
        const catKey = row.category.trim().toLowerCase();
        const matchedCat = catKey ? categoryMap.get(catKey) : undefined;
        return {
          store_id: storeId,
          category_id: matchedCat?.id || null,
          name: row.name.trim(),
          description: row.description.trim() || null,
          price: Math.max(0, Math.round(Number(row.price) || 0)),
          ojol_price: null,
          image_url: resolvedImageUrls[index] || null,
          badge: null,
          stock_mode: "none" as const,
          stock_qty: 0,
          min_stock: 5,
          variants: [],
          is_available: true,
        };
      });

      const { data: insertedMenus, error: insertError } = await supabase
        .from("menus")
        .insert(menuPayloads)
        .select("*");

      if (insertError) throw insertError;

      onSaved((insertedMenus as Menu[]) || [], newlyCreatedCategories);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan menu ke database."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Generate Menu dari Foto (Scan &amp; Adjust)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unggah foto buku menu, papan menu, atau catatan — AI akan mengekstrak daftarnya.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Upload + Preview + Extract */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <label className="md:col-span-5 flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#090D16] hover:border-[#2563EB] cursor-pointer transition min-h-[180px] text-center">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Preview foto menu"
                  className="max-h-44 rounded-xl object-contain"
                />
              ) : (
                <>
                  <Upload className="w-6 h-6 text-[#2563EB]" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Pilih atau Ambil Foto Menu
                  </span>
                  <span className="text-[11px] text-slate-400">
                    JPG, PNG, atau WEBP
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <div className="md:col-span-7 space-y-3">
              {/* Syarat & Ketentuan / Warning Penggunaan */}
              <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-950 dark:text-amber-100">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Syarat &amp; Ketentuan Hasil Scan &amp; Auto-Crop</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed">
                  <li>
                    Kualitas &amp; ketajaman foto hasil crop bergantung pada resolusi gambar yang di-upload serta ukuran foto item pada katalog/daftar menu.
                  </li>
                  <li>
                    Item menu yang tidak memiliki foto/ilustrasi pada gambar sumber tidak akan mendapatkan foto hasil crop otomatis (tetap bisa disimpan dan fotonya diatur manual).
                  </li>
                  <li>
                    Area potong (crop) otomatis dari AI bersifat estimasi — periksa kembali hasil crop di preview dan sesuaikan atau hapus jika ada bagian yang kurang pas.
                  </li>
                  <li>
                    Gunakan gambar yang terang, fokus, dan tidak terpotong agar ekstraksi nama, harga, kategori, serta crop foto lebih akurat.
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={scanning || !imageBase64}
                  onClick={handleExtract}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition disabled:opacity-50"
                >
                  {scanning ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>
                    {scanning ? "Mengekstrak Menu..." : "Ekstrak Menu dengan AI"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={addManualRow}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#2563EB] transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Baris Manual</span>
                </button>
              </div>
            </div>
          </div>

          {/* Alerts */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {/* Editable Draft List */}
          {drafts.length > 0 && (
            <div className="space-y-3">
              {/* Preview Reminder Banner */}
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/50 text-[11px] text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Periksa Preview Sebelum Simpan:</strong> Area crop otomatis bersifat estimasi dan bergantung pada resolusi gambar sumber. Item tanpa foto pada gambar asli tidak memiliki crop otomatis — gunakan tombol <strong>Ganti Foto</strong> atau <strong>Hapus Foto</strong> pada tiap baris sesuai kebutuhan.
                </span>
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Daftar Draft Menu ({selectedCount}/{drafts.length} terpilih)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const allSelected = drafts.every((d) => d.selected);
                    setDrafts((prev) =>
                      prev.map((d) => ({ ...d, selected: !allSelected }))
                    );
                  }}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  {drafts.every((d) => d.selected)
                    ? "Batalkan Semua"
                    : "Pilih Semua"}
                </button>
              </div>

              <datalist id={datalistId}>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name} />
                ))}
              </datalist>

              <div className="space-y-2.5">
                {drafts.map((row) => (
                  <div
                    key={row.id}
                    className={`p-3.5 rounded-xl border transition grid grid-cols-1 md:grid-cols-12 gap-3 items-center ${
                      row.selected
                        ? "bg-[#F8FAFC] dark:bg-[#090D16] border-slate-200 dark:border-slate-800"
                        : "bg-slate-50/50 dark:bg-[#090D16]/40 border-slate-200/60 dark:border-slate-800/50 opacity-60"
                    }`}
                  >
                    {/* Checkbox + Mobile Delete */}
                    <div className="md:col-span-1 flex items-center justify-between md:justify-center">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        onChange={(e) =>
                          updateRow(row.id, "selected", e.target.checked)
                        }
                        aria-label={`Pilih ${row.name || "baris"}`}
                        className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                      />
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="md:hidden p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        aria-label="Hapus baris"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Thumbnail + Photo Controls */}
                    <div className="md:col-span-2 flex items-center gap-2.5">
                      <div className="relative w-14 h-14 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] overflow-hidden flex items-center justify-center shrink-0">
                        {row.imageUrl ? (
                          <>
                            <img
                              src={row.imageUrl}
                              alt={row.name || "Preview item"}
                              className="w-full h-full object-cover"
                            />
                            {row.isAutoCropped && (
                              <span className="absolute bottom-0 inset-x-0 bg-black/65 text-[9px] font-bold text-white text-center py-0.5 leading-none">
                                Auto
                              </span>
                            )}
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-slate-400">
                            <ImageIcon className="w-4 h-4" />
                            <span className="text-[8px] mt-0.5">Kosong</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-1 min-w-0">
                        <label className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] text-[10px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer transition">
                          <RefreshCw className="w-2.5 h-2.5" />
                          <span>{row.imageUrl ? "Ganti Foto" : "Tambah Foto"}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => handleRowPhotoReplace(row.id, e)}
                            className="hidden"
                          />
                        </label>
                        {row.imageUrl && (
                          <button
                            type="button"
                            onClick={() => handleRowPhotoRemove(row.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition text-left"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            <span>Hapus Foto</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Nama Menu */}
                    <div className="md:col-span-3">
                      <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Nama Menu
                      </label>
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => updateRow(row.id, "name", e.target.value)}
                        placeholder="Nama menu"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    {/* Harga */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Harga (Rp)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={row.price}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            "price",
                            e.target.value === "" ? 0 : Number(e.target.value)
                          )
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    {/* Kategori */}
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Kategori
                      </label>
                      <input
                        type="text"
                        list={datalistId}
                        value={row.category}
                        onChange={(e) =>
                          updateRow(row.id, "category", e.target.value)
                        }
                        placeholder="Kategori"
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    {/* Deskripsi */}
                    <div className="md:col-span-1">
                      <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Deskripsi
                      </label>
                      <input
                        type="text"
                        value={row.description}
                        onChange={(e) =>
                          updateRow(row.id, "description", e.target.value)
                        }
                        placeholder="Opsional"
                        className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    {/* Desktop Delete */}
                    <div className="hidden md:flex md:col-span-1 justify-center">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                        aria-label="Hapus baris"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-[#F8FAFC] dark:bg-[#090D16]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#111827] transition"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={saving || selectedCount === 0}
            onClick={handleSaveSelected}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-extrabold transition disabled:opacity-50"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {saving
                ? "Menyimpan..."
                : `Simpan Menu Terpilih (${selectedCount})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
