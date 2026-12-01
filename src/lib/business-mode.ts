import { BusinessMode, Store } from "@/types/database";

export function getStoreBusinessMode(
  store?: Pick<Store, "business_mode"> | null
): BusinessMode {
  return store?.business_mode === "retail" ? "retail" : "fnb";
}

export function getBusinessLabels(mode: BusinessMode) {
  if (mode === "retail") {
    return {
      mode: "retail" as const,
      catalogNav: "Produk & Kategori",
      itemNoun: "Produk",
      searchPlaceholder: "Cari produk cepat...",
      customerLinkLabel: "Katalog Toko",
      dineInLabel: "Beli di Toko",
      takeAwayLabel: "Ambil di Toko",
      tableOrSkuLabel: "Catatan / Kode SKU (Opsional)",
      tableOrSkuPlaceholder: "Contoh: SKU-012 / Rak B",
      stockNav: "Stok & Opname",
      showOjolChannels: false,
      walkInLabel: "Kasir Toko (Walk-in)",
    };
  }

  return {
    mode: "fnb" as const,
    catalogNav: "Menu & Kategori",
    itemNoun: "Menu",
    searchPlaceholder: "Cari menu cepat...",
    customerLinkLabel: "Menu Customer",
    dineInLabel: "Dine-in",
    takeAwayLabel: "Take Away",
    tableOrSkuLabel: "Nomor Meja",
    tableOrSkuPlaceholder: "Contoh: 04",
    stockNav: "Stok & Opname",
    showOjolChannels: true,
    walkInLabel: "Walk-in / Kasir",
  };
}
