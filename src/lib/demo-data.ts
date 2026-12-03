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
  wa_number: "6281234567890",
  show_wa: true,
  tax_percent: 10,
  service_percent: 5,
  is_open: true,
  daily_sales_target: 0,
  cash_drawer_initial: 0,
  staff_pin: "1234",
  staff_list: ["Budi", "Sari", "Dimas"],
  staff_pins: { Budi: "1234", Sari: "2345", Dimas: "3456" },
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

export interface DemoIngredientSeed {
  name: string;
  unit: string;
  stock_qty: number;
  min_stock: number;
}

export interface DemoRecipeSeed {
  menuName: string;
  ingredientName: string;
  qty_needed: number;
}

export interface DemoStoreBundle {
  store: Store;
  categories: Category[];
  menus: Menu[];
  vouchers: Voucher[];
  ingredients: DemoIngredientSeed[];
  recipes: DemoRecipeSeed[];
}

const nowIso = () => new Date().toISOString();

// ============================================================================
// AKUN DEMO STARTER ('demo-starter') — Paket Starter F&B (Rp 49.000/bln, Trial 14 Hari)
// ============================================================================
export const DEMO_STARTER_STORE: Store = {
  id: "demo-starter-id",
  owner_id: null,
  name: "Kedai Nusantara",
  slug: "demo-starter",
  tagline: "Menu praktis harga bersahabat",
  logo_url:
    "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=200&q=80",
  accent_color: "#2563EB",
  banner_url: null,
  promo_posters: [],
  banner_title: null,
  banner_subtitle: null,
  show_banner: false,
  order_mode: "hybrid",
  wa_number: "6281234567891",
  show_wa: true,
  tax_percent: 0,
  service_percent: 0,
  is_open: true,
  daily_sales_target: 1200000,
  cash_drawer_initial: 200000,
  staff_pin: "1234",
  staff_list: ["Rina", "Bagus"],
  staff_pins: { Rina: "1234", Bagus: "2345" },
  active_staff_name: "Rina",
  plan_tier: "starter",
  max_outlets: 1,
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "trial",
  expired_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: nowIso(),
};

export const DEMO_STARTER_CATEGORIES: Category[] = [
  {
    id: "starter-cat-minuman",
    store_id: "demo-starter-id",
    name: "Kopi & Minuman",
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "starter-cat-makanan",
    store_id: "demo-starter-id",
    name: "Makanan Utama",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
  {
    id: "starter-cat-camilan",
    store_id: "demo-starter-id",
    name: "Camilan",
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80",
    sort_order: 3,
  },
];

export const DEMO_STARTER_MENUS: Menu[] = [
  {
    id: "starter-menu-1",
    store_id: "demo-starter-id",
    category_id: "starter-cat-minuman",
    name: "Kopi Tubruk Nusantara",
    description: "Kopi hitam klasik seduhan hangat dengan gula terpisah.",
    price: 12000,
    ojol_price: null,
    hpp: 4000,
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [
      {
        group: "Suhu",
        required: true,
        options: [
          { name: "Hot", price: 0 },
          { name: "Ice", price: 2000 },
        ],
      },
    ],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-2",
    store_id: "demo-starter-id",
    category_id: "starter-cat-minuman",
    name: "Es Kopi Susu Gula Aren",
    description: "Kopi susu creamy dengan gula aren asli dan es kristal.",
    price: 18000,
    ojol_price: null,
    hpp: 6500,
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-3",
    store_id: "demo-starter-id",
    category_id: "starter-cat-minuman",
    name: "Es Teh Manis Jumbo",
    description: "Teh melati segar dengan es batu kristal.",
    price: 8000,
    ojol_price: null,
    hpp: 2000,
    image_url:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-4",
    store_id: "demo-starter-id",
    category_id: "starter-cat-minuman",
    name: "Matcha Latte Dingin",
    description: "Bubuk matcha hijau pilihan berpadu susu UHT dingin.",
    price: 22000,
    ojol_price: null,
    hpp: 8000,
    image_url:
      "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-5",
    store_id: "demo-starter-id",
    category_id: "starter-cat-makanan",
    name: "Nasi Goreng Kampung",
    description: "Nasi goreng bumbu rempah dengan telur mata sapi dan kerupuk.",
    price: 24000,
    ojol_price: null,
    hpp: 10000,
    image_url:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [
      {
        group: "Level Pedas",
        required: true,
        options: [
          { name: "Sedang", price: 0 },
          { name: "Pedas", price: 0 },
        ],
      },
    ],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-6",
    store_id: "demo-starter-id",
    category_id: "starter-cat-makanan",
    name: "Mie Goreng Spesial",
    description: "Mie goreng pedas manis dengan sayuran segar dan bakso.",
    price: 20000,
    ojol_price: null,
    hpp: 8500,
    image_url:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
    badge: "BARU",
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-7",
    store_id: "demo-starter-id",
    category_id: "starter-cat-makanan",
    name: "Ayam Geprek Sambal Bawang",
    description: "Nasi hangat dengan ayam krispi geprek sambal bawang segar.",
    price: 25000,
    ojol_price: null,
    hpp: 11000,
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-8",
    store_id: "demo-starter-id",
    category_id: "starter-cat-camilan",
    name: "Roti Bakar Cokelat Keju",
    description: "Roti panggang mentega dengan taburan cokelat dan keju parut.",
    price: 16000,
    ojol_price: null,
    hpp: 6000,
    image_url:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 20,
    min_stock: 5,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "starter-menu-9",
    store_id: "demo-starter-id",
    category_id: "starter-cat-camilan",
    name: "Pisang Goreng Crispy",
    description: "Pisang kepok goreng renyah dengan saus karamel.",
    price: 14000,
    ojol_price: null,
    hpp: 5000,
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 18,
    min_stock: 5,
    variants: [],
    created_at: nowIso(),
  },
];

export const DEMO_STARTER_INGREDIENTS: DemoIngredientSeed[] = [
  { name: "Biji Kopi Nusantara", unit: "gram", stock_qty: 2500, min_stock: 600 },
  { name: "Susu UHT Full Cream", unit: "ml", stock_qty: 9000, min_stock: 2500 },
  { name: "Gula Aren Cair", unit: "ml", stock_qty: 1800, min_stock: 500 },
  { name: "Beras Pandan Wangi", unit: "gram", stock_qty: 8000, min_stock: 2000 },
  { name: "Ayam Fillet Segar", unit: "gram", stock_qty: 3500, min_stock: 1000 },
];

export const DEMO_STARTER_RECIPES: DemoRecipeSeed[] = [
  { menuName: "Kopi Tubruk Nusantara", ingredientName: "Biji Kopi Nusantara", qty_needed: 15 },
  { menuName: "Es Kopi Susu Gula Aren", ingredientName: "Biji Kopi Nusantara", qty_needed: 18 },
  { menuName: "Es Kopi Susu Gula Aren", ingredientName: "Susu UHT Full Cream", qty_needed: 120 },
  { menuName: "Es Kopi Susu Gula Aren", ingredientName: "Gula Aren Cair", qty_needed: 25 },
  { menuName: "Matcha Latte Dingin", ingredientName: "Susu UHT Full Cream", qty_needed: 150 },
  { menuName: "Nasi Goreng Kampung", ingredientName: "Beras Pandan Wangi", qty_needed: 200 },
  { menuName: "Ayam Geprek Sambal Bawang", ingredientName: "Beras Pandan Wangi", qty_needed: 200 },
  { menuName: "Ayam Geprek Sambal Bawang", ingredientName: "Ayam Fillet Segar", qty_needed: 130 },
];

// ============================================================================
// AKUN DEMO ENTERPRISE CABANG 1 ('demo-enterprise') — Senja Group Food Court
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
  staff_pins: { Andi: "1234", Dewi: "2345", Raka: "3456", Siti: "4567" },
  active_staff_name: "Andi",
  plan_tier: "enterprise",
  max_outlets: 3,
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "active",
  expired_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: nowIso(),
};

export const DEMO_ENTERPRISE_CATEGORIES: Category[] = [
  {
    id: "ent-cat-ricebowl",
    store_id: "demo-enterprise-id",
    name: "Rice Bowl & Meals",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "ent-cat-drinks",
    store_id: "demo-enterprise-id",
    name: "Signature Drinks",
    image_url:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
  {
    id: "ent-cat-snacks",
    store_id: "demo-enterprise-id",
    name: "Snacks & Dessert",
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80",
    sort_order: 3,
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
    hpp: 19000,
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-2",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-ricebowl",
    name: "Chicken Teriyaki Don",
    description: "Paha ayam panggang saus teriyaki manis gurih plus wijen.",
    price: 38000,
    ojol_price: 44000,
    hpp: 16000,
    image_url:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-3",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-ricebowl",
    name: "Salmon Mentai Rice",
    description: "Nasi butter nori dengan salmon panggang dan saus mentai torch.",
    price: 54000,
    ojol_price: 62000,
    hpp: 24000,
    image_url:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
    badge: "PROMO",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-4",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-ricebowl",
    name: "Dory Sambal Matah",
    description: "Ikan dory crispy dengan sambal matah Bali segar.",
    price: 39000,
    ojol_price: 45000,
    hpp: 16500,
    image_url:
      "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-5",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-drinks",
    name: "Signature Matcha Oat",
    description: "Matcha Uji ceremonial dengan oat milk creamy.",
    price: 32000,
    ojol_price: 38000,
    hpp: 12000,
    image_url:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-6",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-drinks",
    name: "Kopi Susu Senja Group",
    description: "House blend espresso dengan susu segar dan gula aren.",
    price: 25000,
    ojol_price: 30000,
    hpp: 8500,
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-7",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-drinks",
    name: "Lychee Yakult Sparkle",
    description: "Soda leci segar dipadukan dengan yakult dingin.",
    price: 24000,
    ojol_price: 28000,
    hpp: 8000,
    image_url:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-8",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-snacks",
    name: "Gyoza Panggang (5 pcs)",
    description: "Dumpling ayam udang panggang renyah dengan saus ponzu.",
    price: 26000,
    ojol_price: 31000,
    hpp: 10500,
    image_url:
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 28,
    min_stock: 6,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-9",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-snacks",
    name: "French Fries Truffle",
    description: "Kentang goreng shoestring dengan minyak truffle dan parmesan.",
    price: 24000,
    ojol_price: 29000,
    hpp: 9000,
    image_url:
      "https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 24,
    min_stock: 5,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent-menu-10",
    store_id: "demo-enterprise-id",
    category_id: "ent-cat-snacks",
    name: "Choco Lava Cake",
    description: "Kue cokelat hangat dengan lelehan ganache di dalamnya.",
    price: 29000,
    ojol_price: 34000,
    hpp: 11500,
    image_url:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    badge: "BARU",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 15,
    min_stock: 4,
    variants: [],
    created_at: nowIso(),
  },
];

export const DEMO_ENTERPRISE_INGREDIENTS: DemoIngredientSeed[] = [
  { name: "Daging Sapi Sliced US", unit: "gram", stock_qty: 5000, min_stock: 1200 },
  { name: "Fillet Paha Ayam", unit: "gram", stock_qty: 6000, min_stock: 1500 },
  { name: "Beras Jepang Pulen", unit: "gram", stock_qty: 12000, min_stock: 3000 },
  { name: "Salmon Fillet Segar", unit: "gram", stock_qty: 2200, min_stock: 600 },
  { name: "Oat Milk Barista", unit: "ml", stock_qty: 8000, min_stock: 2000 },
  { name: "Biji Kopi House Blend", unit: "gram", stock_qty: 4000, min_stock: 1000 },
];

export const DEMO_ENTERPRISE_RECIPES: DemoRecipeSeed[] = [
  { menuName: "Beef Yakiniku Bowl", ingredientName: "Daging Sapi Sliced US", qty_needed: 120 },
  { menuName: "Beef Yakiniku Bowl", ingredientName: "Beras Jepang Pulen", qty_needed: 200 },
  { menuName: "Chicken Teriyaki Don", ingredientName: "Fillet Paha Ayam", qty_needed: 130 },
  { menuName: "Chicken Teriyaki Don", ingredientName: "Beras Jepang Pulen", qty_needed: 200 },
  { menuName: "Salmon Mentai Rice", ingredientName: "Salmon Fillet Segar", qty_needed: 110 },
  { menuName: "Salmon Mentai Rice", ingredientName: "Beras Jepang Pulen", qty_needed: 200 },
  { menuName: "Signature Matcha Oat", ingredientName: "Oat Milk Barista", qty_needed: 180 },
  { menuName: "Kopi Susu Senja Group", ingredientName: "Biji Kopi House Blend", qty_needed: 18 },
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

// ============================================================================
// AKUN DEMO ENTERPRISE CABANG 2 ('demo-enterprise-2') — Senja Express Kemang
// ============================================================================
export const DEMO_ENTERPRISE_2_STORE: Store = {
  id: "demo-enterprise-2-id",
  owner_id: null,
  name: "Senja Express Kemang",
  slug: "demo-enterprise-2",
  tagline: "Grab & Go Coffee Bar Kemang",
  logo_url:
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=200&q=80",
  accent_color: "#0F766E",
  banner_url:
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  promo_posters: [
    "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
  ],
  banner_title: "Senja Express Kemang",
  banner_subtitle: "Pesan cepat tanpa antre, siap ambil di bar.",
  show_banner: true,
  order_mode: "hybrid",
  wa_number: "6281234567893",
  show_wa: true,
  tax_percent: 10,
  service_percent: 0,
  is_open: true,
  daily_sales_target: 3200000,
  cash_drawer_initial: 500000,
  staff_pin: "1234",
  staff_list: ["Fajar", "Lina"],
  staff_pins: { Fajar: "1234", Lina: "2345" },
  active_staff_name: "Fajar",
  plan_tier: "enterprise",
  max_outlets: 3,
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "active",
  expired_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: nowIso(),
};

export const DEMO_ENTERPRISE_2_CATEGORIES: Category[] = [
  {
    id: "ent2-cat-coffee",
    store_id: "demo-enterprise-2-id",
    name: "Kopi & Espresso",
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "ent2-cat-noncoffee",
    store_id: "demo-enterprise-2-id",
    name: "Non-Coffee",
    image_url:
      "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
  {
    id: "ent2-cat-pastry",
    store_id: "demo-enterprise-2-id",
    name: "Pastry & Toast",
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=300&q=80",
    sort_order: 3,
  },
];

export const DEMO_ENTERPRISE_2_MENUS: Menu[] = [
  {
    id: "ent2-menu-1",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-coffee",
    name: "Kopi Susu Kemang",
    description: "Espresso arabika dengan susu segar dan gula aren organik.",
    price: 24000,
    ojol_price: 29000,
    hpp: 8500,
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-2",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-coffee",
    name: "Espresso Tonic Citrus",
    description: "Double shot espresso dingin dengan tonic water dan irisan lemon.",
    price: 28000,
    ojol_price: 33000,
    hpp: 9500,
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    badge: "BARU",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-3",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-coffee",
    name: "Caramel Sea Salt Latte",
    description: "Latte lembut dengan saus karamel dan taburan sea salt.",
    price: 30000,
    ojol_price: 35000,
    hpp: 10500,
    image_url:
      "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-4",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-noncoffee",
    name: "Chocolate Hazelnut Ice",
    description: "Cokelat pekat dengan sirup hazelnut panggang dan susu dingin.",
    price: 27000,
    ojol_price: 32000,
    hpp: 9500,
    image_url:
      "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-5",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-noncoffee",
    name: "Iced Matcha Cream",
    description: "Matcha latte dingin dengan topping cream cheese lembut.",
    price: 31000,
    ojol_price: 36000,
    hpp: 11000,
    image_url:
      "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=600&q=80",
    badge: "PROMO",
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-6",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-pastry",
    name: "Butter Croissant",
    description: "Croissant mentega Prancis renyah dipanggang hangat.",
    price: 22000,
    ojol_price: 26000,
    hpp: 8500,
    image_url:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 20,
    min_stock: 5,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-7",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-pastry",
    name: "Smoked Beef Cheese Toast",
    description: "Roti brioche panggang isi smoked beef dan keju meleleh.",
    price: 32000,
    ojol_price: 37000,
    hpp: 13500,
    image_url:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 15,
    min_stock: 4,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent2-menu-8",
    store_id: "demo-enterprise-2-id",
    category_id: "ent2-cat-pastry",
    name: "Almond Danish",
    description: "Pastry lapis renyah dengan krim almond dan irisan kacang panggang.",
    price: 26000,
    ojol_price: 30000,
    hpp: 10000,
    image_url:
      "https://images.unsplash.com/photo-1530610476181-d83430b64dcd?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 14,
    min_stock: 4,
    variants: [],
    created_at: nowIso(),
  },
];

export const DEMO_ENTERPRISE_2_INGREDIENTS: DemoIngredientSeed[] = [
  { name: "Espresso Arabika Kemang", unit: "gram", stock_qty: 3000, min_stock: 800 },
  { name: "Susu Segar Pasteurisasi", unit: "ml", stock_qty: 10000, min_stock: 3000 },
  { name: "Gula Aren Organik", unit: "ml", stock_qty: 1500, min_stock: 400 },
  { name: "Sirup Karamel", unit: "ml", stock_qty: 1200, min_stock: 300 },
  { name: "Tonic Water Kaleng", unit: "ml", stock_qty: 3000, min_stock: 800 },
];

export const DEMO_ENTERPRISE_2_RECIPES: DemoRecipeSeed[] = [
  { menuName: "Kopi Susu Kemang", ingredientName: "Espresso Arabika Kemang", qty_needed: 18 },
  { menuName: "Kopi Susu Kemang", ingredientName: "Susu Segar Pasteurisasi", qty_needed: 140 },
  { menuName: "Kopi Susu Kemang", ingredientName: "Gula Aren Organik", qty_needed: 25 },
  { menuName: "Espresso Tonic Citrus", ingredientName: "Espresso Arabika Kemang", qty_needed: 18 },
  { menuName: "Espresso Tonic Citrus", ingredientName: "Tonic Water Kaleng", qty_needed: 180 },
  { menuName: "Caramel Sea Salt Latte", ingredientName: "Espresso Arabika Kemang", qty_needed: 18 },
  { menuName: "Caramel Sea Salt Latte", ingredientName: "Susu Segar Pasteurisasi", qty_needed: 150 },
  { menuName: "Caramel Sea Salt Latte", ingredientName: "Sirup Karamel", qty_needed: 20 },
];

// ============================================================================
// AKUN DEMO ENTERPRISE CABANG 3 ('demo-enterprise-3') — Senja Bistro Bandung
// ============================================================================
export const DEMO_ENTERPRISE_3_STORE: Store = {
  id: "demo-enterprise-3-id",
  owner_id: null,
  name: "Senja Bistro Bandung",
  slug: "demo-enterprise-3",
  tagline: "Bistro & Artisan Kitchen Dago",
  logo_url:
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=200&q=80",
  accent_color: "#0F766E",
  banner_url:
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
  promo_posters: [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
  ],
  banner_title: "Senja Bistro Bandung",
  banner_subtitle: "Sajian hangat artisan dari dapur kami di Dago.",
  show_banner: true,
  order_mode: "table",
  wa_number: "6281234567894",
  show_wa: true,
  tax_percent: 10,
  service_percent: 5,
  is_open: true,
  daily_sales_target: 4000000,
  cash_drawer_initial: 750000,
  staff_pin: "1234",
  staff_list: ["Yoga", "Maya"],
  staff_pins: { Yoga: "1234", Maya: "2345" },
  active_staff_name: "Yoga",
  plan_tier: "enterprise",
  max_outlets: 3,
  midtrans_server_key: null,
  midtrans_client_key: null,
  static_qris_url: null,
  subscription_status: "active",
  expired_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
  created_at: nowIso(),
};

export const DEMO_ENTERPRISE_3_CATEGORIES: Category[] = [
  {
    id: "ent3-cat-mains",
    store_id: "demo-enterprise-3-id",
    name: "Bistro Mains",
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80",
    sort_order: 1,
  },
  {
    id: "ent3-cat-drinks",
    store_id: "demo-enterprise-3-id",
    name: "Artisan Drinks",
    image_url:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=300&q=80",
    sort_order: 2,
  },
  {
    id: "ent3-cat-dessert",
    store_id: "demo-enterprise-3-id",
    name: "Dessert",
    image_url:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=300&q=80",
    sort_order: 3,
  },
];

export const DEMO_ENTERPRISE_3_MENUS: Menu[] = [
  {
    id: "ent3-menu-1",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-mains",
    name: "Pasta Carbonara Creamy",
    description: "Spaghetti al dente dengan saus krim keju parmesan dan smoked beef.",
    price: 48000,
    ojol_price: 55000,
    hpp: 19000,
    image_url:
      "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-2",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-mains",
    name: "Chicken Parmigiana",
    description: "Dada ayam crispy berbalut saus tomat marinara dan mozzarella.",
    price: 52000,
    ojol_price: 60000,
    hpp: 21500,
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-3",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-mains",
    name: "Nasi Bakar Cakalang",
    description: "Nasi daun jeruk bakar aroma kemangi dengan suwiran cakalang pedas.",
    price: 36000,
    ojol_price: 42000,
    hpp: 14500,
    image_url:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=600&q=80",
    badge: "PROMO",
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-4",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-mains",
    name: "Truffle Mushroom Soup",
    description: "Sup krim jamur champignon hangat dengan garlic bread.",
    price: 34000,
    ojol_price: 39000,
    hpp: 13000,
    image_url:
      "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-5",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-drinks",
    name: "Iced Peach Tea Artisan",
    description: "Teh hitam seduh dingin dengan potongan buah persik manis.",
    price: 24000,
    ojol_price: 28000,
    hpp: 7500,
    image_url:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "none",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-6",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-drinks",
    name: "Cold Brew Citrus",
    description: "Kopi cold brew 14 jam dengan perasan jeruk sunkist segar.",
    price: 29000,
    ojol_price: 34000,
    hpp: 9500,
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    badge: "BARU",
    is_available: true,
    stock_mode: "recipe",
    stock_qty: 0,
    min_stock: 0,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-7",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-dessert",
    name: "Strawberry Cheesecake",
    description: "Cheesecake lembut dengan selai stroberi Lembang segar.",
    price: 35000,
    ojol_price: 40000,
    hpp: 14000,
    image_url:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80",
    badge: "BESTSELLER",
    is_available: true,
    stock_mode: "direct",
    stock_qty: 16,
    min_stock: 4,
    variants: [],
    created_at: nowIso(),
  },
  {
    id: "ent3-menu-8",
    store_id: "demo-enterprise-3-id",
    category_id: "ent3-cat-dessert",
    name: "Classic Tiramisu Cup",
    description: "Layer ladyfinger kopi espresso dan krim mascarpone lembut.",
    price: 33000,
    ojol_price: 38000,
    hpp: 13000,
    image_url:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
    badge: null,
    is_available: true,
    stock_mode: "direct",
    stock_qty: 14,
    min_stock: 4,
    variants: [],
    created_at: nowIso(),
  },
];

export const DEMO_ENTERPRISE_3_INGREDIENTS: DemoIngredientSeed[] = [
  { name: "Spaghetti Kering Italia", unit: "gram", stock_qty: 4000, min_stock: 1000 },
  { name: "Dada Ayam Fillet", unit: "gram", stock_qty: 4500, min_stock: 1200 },
  { name: "Keju Mozzarella & Parmesan", unit: "gram", stock_qty: 2000, min_stock: 500 },
  { name: "Krim Masak Dairy", unit: "ml", stock_qty: 5000, min_stock: 1500 },
  { name: "Biji Kopi Cold Brew", unit: "gram", stock_qty: 2000, min_stock: 500 },
];

export const DEMO_ENTERPRISE_3_RECIPES: DemoRecipeSeed[] = [
  { menuName: "Pasta Carbonara Creamy", ingredientName: "Spaghetti Kering Italia", qty_needed: 120 },
  { menuName: "Pasta Carbonara Creamy", ingredientName: "Krim Masak Dairy", qty_needed: 100 },
  { menuName: "Pasta Carbonara Creamy", ingredientName: "Keju Mozzarella & Parmesan", qty_needed: 35 },
  { menuName: "Chicken Parmigiana", ingredientName: "Dada Ayam Fillet", qty_needed: 150 },
  { menuName: "Chicken Parmigiana", ingredientName: "Keju Mozzarella & Parmesan", qty_needed: 40 },
  { menuName: "Cold Brew Citrus", ingredientName: "Biji Kopi Cold Brew", qty_needed: 22 },
];

export const DEMO_ACCOUNTS_SUMMARY = [
  {
    tier: "Starter",
    slug: "demo-starter",
    name: "Kedai Nusantara",
    staffPin: "1234",
    statusLabel: "F&B • Trial 14 Hari",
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

export function getDemoStoreBundle(slug: string): DemoStoreBundle | null {
  switch (slug) {
    case "kopi-senja":
      return {
        store: DEMO_STORE,
        categories: DEMO_CATEGORIES,
        menus: DEMO_MENUS,
        vouchers: DEMO_PRO_VOUCHERS,
        ingredients: [],
        recipes: [],
      };
    case "demo-starter":
      return {
        store: DEMO_STARTER_STORE,
        categories: DEMO_STARTER_CATEGORIES,
        menus: DEMO_STARTER_MENUS,
        vouchers: [],
        ingredients: DEMO_STARTER_INGREDIENTS,
        recipes: DEMO_STARTER_RECIPES,
      };
    case "demo-enterprise":
      return {
        store: DEMO_ENTERPRISE_STORE,
        categories: DEMO_ENTERPRISE_CATEGORIES,
        menus: DEMO_ENTERPRISE_MENUS,
        vouchers: DEMO_ENTERPRISE_VOUCHERS,
        ingredients: DEMO_ENTERPRISE_INGREDIENTS,
        recipes: DEMO_ENTERPRISE_RECIPES,
      };
    case "demo-enterprise-2":
      return {
        store: DEMO_ENTERPRISE_2_STORE,
        categories: DEMO_ENTERPRISE_2_CATEGORIES,
        menus: DEMO_ENTERPRISE_2_MENUS,
        vouchers: [],
        ingredients: DEMO_ENTERPRISE_2_INGREDIENTS,
        recipes: DEMO_ENTERPRISE_2_RECIPES,
      };
    case "demo-enterprise-3":
      return {
        store: DEMO_ENTERPRISE_3_STORE,
        categories: DEMO_ENTERPRISE_3_CATEGORIES,
        menus: DEMO_ENTERPRISE_3_MENUS,
        vouchers: [],
        ingredients: DEMO_ENTERPRISE_3_INGREDIENTS,
        recipes: DEMO_ENTERPRISE_3_RECIPES,
      };
    default:
      return null;
  }
}
