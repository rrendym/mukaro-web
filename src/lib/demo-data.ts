import { Category, Menu, Store, Voucher } from "@/types/database";

export const DEMO_STORE: Store = {
  id: "demo-kopi-senja-id",
  owner_id: null,
  name: "Kopi Senja",
  slug: "kopi-senja",
  tagline: "Seduh hangat setiap hari",
  logo_url:
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80",
  accent_color: "#C8102E",
  banner_url:
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  promo_posters: [
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
  ],
  banner_title: "Promo Senja Hemat 20%",
  banner_subtitle:
    "Nikmati Es Kopi Susu Gula Aren + Butter Croissant hanya Rp 39.000 setiap hari pukul 15.00 - 18.00.",
  show_banner: true,
  order_mode: "table",
  business_mode: "fnb",
  wa_number: "6281234567890",
  show_wa: true,
  tax_percent: 10,
  service_percent: 5,
  is_open: true,
  daily_sales_target: 0,
  cash_drawer_initial: 0,
  staff_pin: "1234",
  staff_list: ["Budi", "Sari", "Dimas"],
  active_staff_name: "Budi",
  plan_tier: "pro",
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "active",
  expired_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: new Date().toISOString(),
};

export const DEMO_CATEGORIES: Category[] = [
  {
    id: "cat-coffee",
    store_id: "demo-kopi-senja-id",
    name: "Coffee",
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "cat-non-coffee",
    store_id: "demo-kopi-senja-id",
    name: "Non-Coffee",
    image_url:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
  {
    id: "cat-pastry",
    store_id: "demo-kopi-senja-id",
    name: "Pastry",
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80",
    sort_order: 3,
  },
  {
    id: "cat-meals",
    store_id: "demo-kopi-senja-id",
    name: "Meals",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80",
    sort_order: 4,
  },
];

export const DEMO_MENUS: Menu[] = [
  {
    id: "menu-1",
    store_id: "demo-kopi-senja-id",
    category_id: "cat-coffee",
    name: "Es Kopi Susu Senja",
    description:
      "Espresso house blend arabika dengan susu segar creamy dan gula aren organik pilihan.",
    price: 24000,
    ojol_price: 29000,
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 5,
    variants: [
      {
        group: "Suhu",
        required: true,
        options: [
          { name: "Ice", price: 0 },
          { name: "Hot", price: 0 },
        ],
      },
      {
        group: "Level Gula",
        required: true,
        options: [
          { name: "Normal", price: 0 },
          { name: "Less Sugar", price: 0 },
        ],
      },
      {
        group: "Add-on",
        required: false,
        options: [
          { name: "Extra Shot Espresso", price: 6000 },
          { name: "Oat Milk", price: 8000 },
        ],
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "menu-2",
    store_id: "demo-kopi-senja-id",
    category_id: "cat-coffee",
    name: "Caramel Macchiato",
    description:
      "Perpaduan espresso lembut, steamed milk, dan saus karamel rumahan yang wangi.",
    price: 28000,
    ojol_price: 34000,
    image_url:
      "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80",
    badge: "PROMO",
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 5,
    variants: [
      {
        group: "Suhu",
        required: true,
        options: [
          { name: "Ice", price: 0 },
          { name: "Hot", price: 0 },
        ],
      },
      {
        group: "Add-on",
        required: false,
        options: [{ name: "Extra Caramel Drizzle", price: 4000 }],
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "menu-3",
    store_id: "demo-kopi-senja-id",
    category_id: "cat-non-coffee",
    name: "Uji Matcha Latte",
    description:
      "Pure matcha grade A dari Uji, Jepang, dikocok dengan susu segar rendah lemak.",
    price: 29000,
    ojol_price: 35000,
    image_url:
      "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
    badge: "BARU",
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 5,
    variants: [
      {
        group: "Suhu",
        required: true,
        options: [
          { name: "Ice", price: 0 },
          { name: "Hot", price: 0 },
        ],
      },
      {
        group: "Add-on",
        required: false,
        options: [
          { name: "Cheese Foam", price: 6000 },
          { name: "Oat Milk", price: 8000 },
        ],
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "menu-4",
    store_id: "demo-kopi-senja-id",
    category_id: "cat-pastry",
    name: "French Butter Croissant",
    description:
      "Pastry renyah berlapis-lapis dipanggang segar setiap pagi dengan mentega Prancis.",
    price: 22000,
    ojol_price: 26000,
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 18,
    min_stock: 5,
    variants: [
      {
        group: "Penyajian",
        required: true,
        options: [
          { name: "Hangatkan", price: 0 },
          { name: "Suhu Ruang", price: 0 },
        ],
      },
      {
        group: "Saus Pendamping",
        required: false,
        options: [
          { name: "Selai Stroberi", price: 4000 },
          { name: "Cokelat Hazelnut", price: 5000 },
        ],
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "menu-5",
    store_id: "demo-kopi-senja-id",
    category_id: "cat-pastry",
    name: "Pain au Chocolat",
    description:
      "Croissant lembut berisi dua batang cokelat hitam Belgia yang lumer di dalam.",
    price: 25000,
    ojol_price: 29000,
    image_url:
      "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 12,
    min_stock: 5,
    variants: [
      {
        group: "Penyajian",
        required: true,
        options: [
          { name: "Hangatkan", price: 0 },
          { name: "Suhu Ruang", price: 0 },
        ],
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "menu-6",
    store_id: "demo-kopi-senja-id",
    category_id: "cat-meals",
    name: "Chicken Katsu Donburi",
    description:
      "Nasi hangat pulen dengan ayam katsu renyah, telur setengah matang, dan saus tare spesial.",
    price: 38000,
    ojol_price: 45000,
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 15,
    min_stock: 5,
    variants: [
      {
        group: "Level Pedas",
        required: true,
        options: [
          { name: "Tidak Pedas", price: 0 },
          { name: "Sedang", price: 0 },
          { name: "Pedas", price: 0 },
        ],
      },
      {
        group: "Add-on",
        required: false,
        options: [
          { name: "Extra Telur", price: 5000 },
          { name: "Extra Nasi", price: 6000 },
        ],
      },
    ],
    created_at: new Date().toISOString(),
  },
];

export const DEMO_PRO_VOUCHERS: Voucher[] = [
  {
    id: "voucher-pro-1",
    store_id: "demo-kopi-senja-id",
    code: "SENJA20",
    discount_type: "percent",
    discount_value: 20,
    min_order: 30000,
    is_active: true,
    show_in_customer_bar: true,
  },
];

// ============================================================================
// AKUN DEMO STARTER ('demo-starter') — Contoh Usaha Retail (Rp 49.000/bln, Trial 14 Hari)
// ============================================================================
export const DEMO_STARTER_STORE: Store = {
  id: "demo-starter-id",
  owner_id: null,
  name: "Toko Nusantara Retail",
  slug: "demo-starter",
  tagline: "Kebutuhan harian & aksesoris pilihan",
  logo_url:
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80",
  accent_color: "#2563EB",
  banner_url: null,
  promo_posters: [],
  banner_title: null,
  banner_subtitle: null,
  show_banner: false,
  order_mode: "hybrid",
  business_mode: "retail",
  wa_number: "6281234567891",
  show_wa: true,
  tax_percent: 0,
  service_percent: 0,
  is_open: true,
  daily_sales_target: 500000,
  cash_drawer_initial: 150000,
  staff_pin: "1234",
  staff_list: ["Rina"],
  active_staff_name: "Rina",
  plan_tier: "starter",
  max_outlets: 1,
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "trial",
  expired_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: new Date().toISOString(),
};

export const DEMO_STARTER_CATEGORIES: Category[] = [
  {
    id: "starter-cat-aksesoris",
    store_id: "demo-starter-id",
    name: "Aksesoris",
    image_url:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "starter-cat-harian",
    store_id: "demo-starter-id",
    name: "Harian",
    image_url:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
];

export const DEMO_STARTER_MENUS: Menu[] = [
  {
    id: "starter-menu-1",
    store_id: "demo-starter-id",
    category_id: "starter-cat-aksesoris",
    name: "Tumbler Stainless 500ml",
    description: "Botol minum tahan panas/dingin hingga 12 jam, bebas BPA.",
    price: 75000,
    ojol_price: null,
    image_url:
      "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 24,
    min_stock: 5,
    variants: [],
    created_at: new Date().toISOString(),
  },
  {
    id: "starter-menu-2",
    store_id: "demo-starter-id",
    category_id: "starter-cat-aksesoris",
    name: "Kabel Type-C Fast Charge",
    description: "Kabel braided 1.5m mendukung pengisian cepat hingga 65W.",
    price: 45000,
    ojol_price: null,
    image_url:
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 40,
    min_stock: 10,
    variants: [],
    created_at: new Date().toISOString(),
  },
  {
    id: "starter-menu-3",
    store_id: "demo-starter-id",
    category_id: "starter-cat-harian",
    name: "Tote Bag Kanvas Tebal",
    description: "Tas belanja kanvas premium muat laptop 14 inci.",
    price: 55000,
    ojol_price: null,
    image_url:
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 18,
    min_stock: 5,
    variants: [],
    created_at: new Date().toISOString(),
  },
  {
    id: "starter-menu-4",
    store_id: "demo-starter-id",
    category_id: "starter-cat-harian",
    name: "Notebook A5 Hardcover",
    description: "Buku catatan 160 halaman kertas 100gsm halus untuk kerja/kuliah.",
    price: 38000,
    ojol_price: null,
    image_url:
      "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=600&q=80",
    badge: "BARU",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 30,
    min_stock: 5,
    variants: [],
    created_at: new Date().toISOString(),
  },
];

// ============================================================================
// AKUN DEMO ENTERPRISE ('demo-enterprise') — Paket Enterprise (Rp 199.000/bln, 3 Outlet)
// ============================================================================
export const DEMO_ENTERPRISE_STORE: Store = {
  id: "demo-enterprise-id",
  owner_id: null,
  name: "Senja Group Food Court",
  slug: "demo-enterprise",
  tagline: "Multi-tenant & cabang terintegrasi",
  logo_url:
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=200&q=80",
  accent_color: "#0F766E",
  banner_url:
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
  promo_posters: [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  ],
  banner_title: "Promo Multi-Tenant Hemat 15%",
  banner_subtitle: "Berlaku untuk pesanan Dine-in & Take Away di seluruh tenant.",
  show_banner: true,
  order_mode: "hybrid",
  wa_number: "6281234567892",
  show_wa: true,
  tax_percent: 10,
  service_percent: 5,
  is_open: true,
  daily_sales_target: 5000000,
  cash_drawer_initial: 1000000,
  staff_pin: "1234",
  staff_list: ["Andi", "Dewi", "Raka", "Siti"],
  active_staff_name: "Andi",
  plan_tier: "enterprise",
  max_outlets: 3,
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "active",
  expired_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: new Date().toISOString(),
};

export const DEMO_ENTERPRISE_CATEGORIES: Category[] = [
  {
    id: "ent-cat-ricebowl",
    store_id: "demo-enterprise-id",
    name: "Rice Bowl",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "ent-cat-drinks",
    store_id: "demo-enterprise-id",
    name: "Beverages",
    image_url:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
];

export const DEMO_ENTERPRISE_MENUS: Menu[] = [
  {
    id: "ent-menu-1",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-ricebowl",
    name: "Beef Yakiniku Bowl",
    description: "Irisan daging sapi panggang saus yakiniku dengan nasi pulen.",
    price: 45000,
    ojol_price: 52000,
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 30,
    min_stock: 5,
    variants: [],
    created_at: new Date().toISOString(),
  },
  {
    id: "ent-menu-2",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-drinks",
    name: "Signature Matcha Oat",
    description: "Matcha Uji ceremonial dengan oat milk creamy.",
    price: 32000,
    ojol_price: 38000,
    image_url:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80",
    badge: "PROMO",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 25,
    min_stock: 5,
    variants: [],
    created_at: new Date().toISOString(),
  },
];

export const DEMO_ENTERPRISE_VOUCHERS: Voucher[] = [
  {
    id: "voucher-ent-1",
    store_id: "demo-enterprise-id",
    code: "GROUP15",
    discount_type: "percent",
    discount_value: 15,
    min_order: 50000,
    is_active: true,
    show_in_customer_bar: true,
  },
];

export const DEMO_ACCOUNTS_SUMMARY = [
  {
    tier: "Starter",
    slug: "demo-starter",
    name: "Toko Nusantara Retail",
    staffPin: "1234",
    statusLabel: "Retail • Trial 14 Hari",
  },
  {
    tier: "Pro",
    slug: "kopi-senja",
    name: "Kopi Senja",
    staffPin: "1234",
    statusLabel: "F&B • Aktif (Pro)",
  },
  {
    tier: "Enterprise",
    slug: "demo-enterprise",
    name: "Senja Group Food Court",
    staffPin: "1234",
    statusLabel: "Multi-Cabang • Aktif (3 Outlet)",
  },
] as const;

export function getDemoStoreBundle(slug: string): {
  store: Store;
  categories: Category[];
  menus: Menu[];
  vouchers: Voucher[];
} | null {
  switch (slug) {
    case "kopi-senja":
      return {
        store: DEMO_STORE,
        categories: DEMO_CATEGORIES,
        menus: DEMO_MENUS,
        vouchers: DEMO_PRO_VOUCHERS,
      };
    case "demo-starter":
      return {
        store: DEMO_STARTER_STORE,
        categories: DEMO_STARTER_CATEGORIES,
        menus: DEMO_STARTER_MENUS,
        vouchers: [],
      };
    case "demo-enterprise":
      return {
        store: DEMO_ENTERPRISE_STORE,
        categories: DEMO_ENTERPRISE_CATEGORIES,
        menus: DEMO_ENTERPRISE_MENUS,
        vouchers: DEMO_ENTERPRISE_VOUCHERS,
      };
    default:
      return null;
  }
}
