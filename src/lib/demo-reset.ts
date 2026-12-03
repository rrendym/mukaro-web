import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getDemoStoreBundle } from "@/lib/demo-data";
import type { OrderSource, OrderStatus, PaymentMethod, PaymentStatus } from "@/types/database";

type OrderType = "dine_in" | "takeaway" | "ojol";

export const DEMO_WHITELIST_SLUGS = [
  "demo-starter",
  "demo-enterprise",
  "demo-enterprise-2",
  "demo-enterprise-3",
] as const;

export type DemoWhitelistSlug = (typeof DEMO_WHITELIST_SLUGS)[number];

const DEMO_RESET_SETTINGS_KEY = "demo_reset_last_date";
const ENTERPRISE_SLUGS = new Set<string>([
  "demo-enterprise",
  "demo-enterprise-2",
  "demo-enterprise-3",
]);

export function isWhitelistedDemoSlug(slug: string): slug is DemoWhitelistSlug {
  return (DEMO_WHITELIST_SLUGS as readonly string[]).includes(slug);
}

/**
 * Returns current date string (YYYY-MM-DD) in Asia/Jakarta (WIB).
 */
export function getJakartaDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export interface DemoResetResult {
  reset: boolean;
  skipped: boolean;
  dateWib: string;
  usedServiceRole: boolean;
  resetSlugs: string[];
  error?: string;
}

const globalForDemoReset = globalThis as unknown as {
  __mukaroDemoResetPromise?: Promise<DemoResetResult>;
};

function createSeededRandom(seedInput: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedInput.length; i += 1) {
    hash ^= seedInput.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return () => {
    hash += 0x6d2b79f5;
    let t = hash;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

async function tryClaimDailyLock(
  supabase: SupabaseClient,
  todayWib: string,
  force: boolean
): Promise<{ claimed: boolean; alreadyDone: boolean }> {
  // 1. Check & atomically claim via stores.demo_last_reset_date on 'demo-starter'
  // (kopi-senja is intentionally left untouched)
  const { data: markerStore, error: markerErr } = await supabase
    .from("stores")
    .select("id, demo_last_reset_date")
    .eq("slug", "demo-starter")
    .maybeSingle();

  if (!markerErr && markerStore) {
    const currentMarker = (
      markerStore as { demo_last_reset_date?: string | null }
    ).demo_last_reset_date;

    if (!force && currentMarker === todayWib) {
      return { claimed: false, alreadyDone: true };
    }

    let claimQuery = supabase
      .from("stores")
      .update({ demo_last_reset_date: todayWib })
      .eq("id", markerStore.id)
      .eq("slug", "demo-starter");

    if (!force) {
      claimQuery = claimQuery.or(
        `demo_last_reset_date.is.null,demo_last_reset_date.neq.${todayWib}`
      );
    }

    const { data: claimedRows, error: claimErr } = await claimQuery.select("id");
    if (!claimErr) {
      return {
        claimed: Boolean(claimedRows && claimedRows.length > 0),
        alreadyDone: !claimedRows || claimedRows.length === 0,
      };
    }
  }

  // 2. Fallback lock via app_settings if demo_last_reset_date column isn't migrated
  const { data: settingRow, error: settingErr } = await supabase
    .from("app_settings")
    .select("value")
    .eq("key", DEMO_RESET_SETTINGS_KEY)
    .maybeSingle();

  if (!settingErr) {
    const valStr =
      typeof settingRow?.value === "string"
        ? settingRow.value
        : (settingRow?.value as { date?: string } | null)?.date;

    if (!force && valStr === todayWib) {
      return { claimed: false, alreadyDone: true };
    }

    const { error: upsertErr } = await supabase.from("app_settings").upsert(
      {
        key: DEMO_RESET_SETTINGS_KEY,
        value: todayWib,
      },
      { onConflict: "key" }
    );

    if (!upsertErr) {
      return { claimed: true, alreadyDone: false };
    }
  }

  // If neither lock table/column is accessible, allow force-only or skip safely
  return { claimed: force, alreadyDone: false };
}

interface InsertedMenuRow {
  id: string;
  name: string;
  price: number;
  ojol_price: number | null;
}

interface GeneratedOrderRecord {
  store_id: string;
  order_number: string;
  customer_name: string;
  table_number: string | null;
  order_type: OrderType;
  order_source: OrderSource;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  subtotal: number;
  tax_amount: number;
  service_amount: number;
  discount_amount: number;
  total_amount: number;
  notes: string | null;
  void_reason: string | null;
  cashier_name: string | null;
  created_at: string;
  items: Array<{
    menu_id: string;
    menu_name: string;
    qty: number;
    unit_price: number;
    selected_variants: Array<{ group: string; option: string; price_delta: number }>;
    item_notes: string | null;
    subtotal: number;
  }>;
}

const CUSTOMER_NAMES = [
  "Andi Pratama",
  "Budi Santoso",
  "Citra Lestari",
  "Dewi Anggraini",
  "Eko Saputra",
  "Fitri Rahma",
  "Gilang Ramadhan",
  "Hana Permata",
  "Indra Wijaya",
  "Joko Susilo",
  "Kartika Sari",
  "Lukman Hakim",
  "Maya Putri",
  "Nadia Kusuma",
  "Oky Setiawan",
  "Putri Amelia",
  "Rizky Fauzan",
  "Siska Amelia",
  "Taufik Hidayat",
  "Vina Maharani",
];

function build30DayOrders(params: {
  storeId: string;
  slug: string;
  todayWib: string;
  taxPercent: number;
  servicePercent: number;
  staffList: string[];
  menus: InsertedMenuRow[];
}): GeneratedOrderRecord[] {
  const { storeId, slug, todayWib, taxPercent, servicePercent, staffList, menus } = params;
  if (menus.length === 0) return [];

  const rand = createSeededRandom(`${slug}:${todayWib}:30d`);
  const prefix = slug
    .replace("demo-", "")
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 4)
    .toUpperCase();

  const [y, m, d] = todayWib.split("-").map(Number);
  const baseMidnightWibMs = Date.UTC(y, m - 1, d, 0, 0, 0) - 7 * 3600 * 1000;

  const orders: GeneratedOrderRecord[] = [];
  const cashiers = staffList.length > 0 ? staffList : ["Kasir"];

  for (let dayOffset = 29; dayOffset >= 0; dayOffset -= 1) {
    const dayStartMs = baseMidnightWibMs - dayOffset * 86400 * 1000;
    const wibDate = new Date(dayStartMs + 7 * 3600 * 1000);
    const dayOfWeek = wibDate.getUTCDay(); // 0=Sun, 5=Fri, 6=Sat
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;

    const orderCount = isWeekend
      ? 10 + Math.floor(rand() * 4)
      : 7 + Math.floor(rand() * 4);

    const dateCompact = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "2-digit",
      month: "2-digit",
      day: "2-digit",
    })
      .format(new Date(dayStartMs))
      .replace(/-/g, "");

    for (let seq = 1; seq <= orderCount; seq += 1) {
      const hour = 9 + Math.floor(rand() * 12); // 09:00 - 20:59 WIB
      const minute = Math.floor(rand() * 60);
      const createdAt = new Date(
        dayStartMs + hour * 3600 * 1000 + minute * 60 * 1000
      ).toISOString();

      const itemCount = 1 + Math.floor(rand() * 3); // 1 - 3 items
      const chosenIndices = new Set<number>();
      while (chosenIndices.size < Math.min(itemCount, menus.length)) {
        chosenIndices.add(Math.floor(rand() * menus.length));
      }

      const roll = rand();
      let paymentMethod: PaymentMethod = "qris";
      let orderType: OrderType = "dine_in";
      let orderSource: OrderSource = "walk_in";

      if (roll < 0.48) {
        paymentMethod = "qris";
        orderType = rand() < 0.65 ? "dine_in" : "takeaway";
        orderSource = rand() < 0.5 ? "walk_in" : "qr_menu";
      } else if (roll < 0.8) {
        paymentMethod = "cash";
        orderType = rand() < 0.6 ? "dine_in" : "takeaway";
        orderSource = "walk_in";
      } else {
        paymentMethod = "ojol_platform";
        orderType = "ojol";
        const ojolRoll = rand();
        orderSource =
          ojolRoll < 0.45 ? "gofood" : ojolRoll < 0.8 ? "grabfood" : "shopeefood";
      }

      const items = Array.from(chosenIndices).map((idx) => {
        const menu = menus[idx];
        const qty = rand() < 0.72 ? 1 : 2;
        const unitPrice =
          orderType === "ojol" && menu.ojol_price ? menu.ojol_price : menu.price;
        return {
          menu_id: menu.id,
          menu_name: menu.name,
          qty,
          unit_price: unitPrice,
          selected_variants: [],
          item_notes: null,
          subtotal: unitPrice * qty,
        };
      });

      const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
      const discountAmount = rand() < 0.15 && subtotal >= 60000 ? 5000 : 0;
      const taxableBase = Math.max(0, subtotal - discountAmount);
      const taxAmount = Math.round((taxableBase * taxPercent) / 100);
      const serviceAmount =
        orderType === "dine_in"
          ? Math.round((taxableBase * servicePercent) / 100)
          : 0;
      const totalAmount = taxableBase + taxAmount + serviceAmount;

      const isTodayLive = dayOffset === 0 && seq > orderCount - 2;
      const orderStatus: OrderStatus = isTodayLive
        ? seq === orderCount
          ? "queued"
          : "preparing"
        : "completed";
      const paymentStatus: PaymentStatus =
        isTodayLive && paymentMethod === "cash" ? "unpaid" : "paid";

      const tableNumber =
        orderType === "dine_in"
          ? String(1 + Math.floor(rand() * 12)).padStart(2, "0")
          : null;

      orders.push({
        store_id: storeId,
        order_number: `ORD-${prefix}-${dateCompact}-${String(seq).padStart(3, "0")}`,
        customer_name:
          CUSTOMER_NAMES[Math.floor(rand() * CUSTOMER_NAMES.length)],
        table_number: tableNumber,
        order_type: orderType,
        order_source: orderSource,
        payment_method: paymentMethod,
        payment_status: paymentStatus,
        order_status: orderStatus,
        subtotal,
        tax_amount: taxAmount,
        service_amount: serviceAmount,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        notes: null,
        void_reason: null,
        cashier_name: cashiers[Math.floor(rand() * cashiers.length)],
        created_at: createdAt,
        items,
      });
    }
  }

  return orders;
}

async function resetSingleDemoStore(
  supabase: SupabaseClient,
  slug: DemoWhitelistSlug,
  todayWib: string,
  enterpriseOwnerId: string | null
): Promise<boolean> {
  // Strict whitelist double-check
  if (!isWhitelistedDemoSlug(slug)) return false;

  const bundle = getDemoStoreBundle(slug);
  if (!bundle) return false;

  const { store: baseline, categories, menus, vouchers, ingredients, recipes } = bundle;

  const { data: existingStore } = await supabase
    .from("stores")
    .select("id, owner_id")
    .eq("slug", slug)
    .maybeSingle();

  const preservedOwnerId =
    existingStore?.owner_id ??
    (ENTERPRISE_SLUGS.has(slug) ? enterpriseOwnerId : null);

  const storePayload: Record<string, unknown> = {
    name: baseline.name,
    slug: baseline.slug,
    tagline: baseline.tagline,
    logo_url: baseline.logo_url,
    accent_color: baseline.accent_color,
    banner_url: baseline.banner_url,
    promo_posters: baseline.promo_posters || [],
    banner_title: baseline.banner_title,
    banner_subtitle: baseline.banner_subtitle,
    show_banner: baseline.show_banner,
    order_mode: baseline.order_mode,
    wa_number: baseline.wa_number,
    show_wa: baseline.show_wa,
    tax_percent: baseline.tax_percent,
    service_percent: baseline.service_percent,
    is_open: true,
    daily_sales_target: baseline.daily_sales_target,
    cash_drawer_initial: baseline.cash_drawer_initial,
    staff_pin: baseline.staff_pin,
    staff_list: baseline.staff_list || [],
    staff_pins: baseline.staff_pins || {},
    active_staff_name: baseline.active_staff_name || null,
    plan_tier: baseline.plan_tier || "pro",
    max_outlets: baseline.max_outlets || 1,
    subscription_status: baseline.subscription_status,
    expired_at: baseline.expired_at,
    demo_last_reset_date: todayWib,
  };

  if (preservedOwnerId) {
    storePayload.owner_id = preservedOwnerId;
  }

  let storeId: string;

  if (existingStore?.id) {
    storeId = existingStore.id;
    const { error: updErr } = await supabase
      .from("stores")
      .update(storePayload)
      .eq("id", storeId)
      .eq("slug", slug);

    if (updErr) {
      const safePayload = { ...storePayload };
      delete safePayload.demo_last_reset_date;
      delete safePayload.promo_posters;
      delete safePayload.staff_pins;
      await supabase
        .from("stores")
        .update(safePayload)
        .eq("id", storeId)
        .eq("slug", slug);
    }
  } else {
    const { data: inserted, error: insErr } = await supabase
      .from("stores")
      .insert(storePayload)
      .select("id")
      .single();

    if (insErr || !inserted?.id) {
      const safePayload = { ...storePayload };
      delete safePayload.demo_last_reset_date;
      delete safePayload.promo_posters;
      delete safePayload.staff_pins;
      const { data: fallbackIns } = await supabase
        .from("stores")
        .insert(safePayload)
        .select("id")
        .single();
      if (!fallbackIns?.id) return false;
      storeId = fallbackIns.id;
    } else {
      storeId = inserted.id;
    }
  }

  // Delete orders & order_items ONLY for this whitelisted demo storeId
  const { data: storeOrders } = await supabase
    .from("orders")
    .select("id")
    .eq("store_id", storeId);

  if (storeOrders && storeOrders.length > 0) {
    const orderIds = storeOrders.map((o) => o.id);
    for (const batch of chunkArray(orderIds, 200)) {
      await supabase.from("order_items").delete().in("order_id", batch);
    }
    await supabase.from("orders").delete().eq("store_id", storeId);
  }

  // Delete menu_recipes linked to existing menus/ingredients for this store
  const { data: oldMenus } = await supabase
    .from("menus")
    .select("id")
    .eq("store_id", storeId);
  if (oldMenus && oldMenus.length > 0) {
    const oldMenuIds = oldMenus.map((m) => m.id);
    for (const batch of chunkArray(oldMenuIds, 200)) {
      await supabase.from("menu_recipes").delete().in("menu_id", batch);
    }
  }

  // Delete vouchers, menus, ingredients, categories ONLY for this whitelisted demo storeId
  await supabase.from("vouchers").delete().eq("store_id", storeId);
  await supabase.from("menus").delete().eq("store_id", storeId);
  await supabase.from("ingredients").delete().eq("store_id", storeId);
  await supabase.from("categories").delete().eq("store_id", storeId);

  // Re-insert baseline categories and map old IDs -> new DB UUIDs
  const categoryIdMap = new Map<string, string>();
  for (const cat of categories) {
    const { data: insCat } = await supabase
      .from("categories")
      .insert({
        store_id: storeId,
        name: cat.name,
        image_url: cat.image_url,
        sort_order: cat.sort_order,
      })
      .select("id")
      .single();

    if (insCat?.id) {
      categoryIdMap.set(cat.id, insCat.id);
    }
  }

  // Re-insert baseline menus and collect inserted UUIDs
  let insertedMenus: InsertedMenuRow[] = [];
  if (menus.length > 0) {
    const menuRows = menus.map((m) => ({
      store_id: storeId,
      category_id: m.category_id
        ? categoryIdMap.get(m.category_id) || null
        : null,
      name: m.name,
      description: m.description,
      price: m.price,
      ojol_price: m.ojol_price,
      image_url: m.image_url,
      badge: m.badge,
      is_available: m.is_available,
      stock_mode: m.stock_mode,
      stock_qty: m.stock_qty,
      min_stock: m.min_stock,
      variants: m.variants,
    }));
    const { data: insMenus } = await supabase
      .from("menus")
      .insert(menuRows)
      .select("id, name, price, ojol_price");
    if (insMenus) {
      insertedMenus = insMenus as InsertedMenuRow[];
    }
  }

  // Re-insert baseline ingredients
  const ingredientIdByName = new Map<string, string>();
  if (ingredients.length > 0) {
    const ingredientRows = ingredients.map((ing) => ({
      store_id: storeId,
      name: ing.name,
      unit: ing.unit,
      stock_qty: ing.stock_qty,
      min_stock: ing.min_stock,
    }));
    const { data: insIngs } = await supabase
      .from("ingredients")
      .insert(ingredientRows)
      .select("id, name");
    if (insIngs) {
      for (const ing of insIngs as Array<{ id: string; name: string }>) {
        ingredientIdByName.set(ing.name, ing.id);
      }
    }
  }

  // Re-insert baseline menu_recipes
  if (recipes.length > 0 && insertedMenus.length > 0) {
    const menuIdByName = new Map<string, string>();
    for (const m of insertedMenus) {
      menuIdByName.set(m.name, m.id);
    }

    const recipeRows = recipes
      .map((r) => {
        const menuId = menuIdByName.get(r.menuName);
        const ingredientId = ingredientIdByName.get(r.ingredientName);
        if (!menuId || !ingredientId) return null;
        return {
          menu_id: menuId,
          ingredient_id: ingredientId,
          qty_needed: r.qty_needed,
        };
      })
      .filter(
        (r): r is { menu_id: string; ingredient_id: string; qty_needed: number } =>
          r !== null
      );

    if (recipeRows.length > 0) {
      await supabase.from("menu_recipes").insert(recipeRows);
    }
  }

  // Re-insert baseline vouchers
  if (vouchers.length > 0) {
    const voucherRows = vouchers.map((v) => ({
      store_id: storeId,
      code: v.code,
      discount_type: v.discount_type,
      discount_value: v.discount_value,
      min_order: v.min_order,
      is_active: v.is_active,
      show_in_customer_bar: v.show_in_customer_bar ?? true,
    }));
    await supabase.from("vouchers").insert(voucherRows);
  }

  // Re-insert 30 days of consistent transaction history
  const generatedOrders = build30DayOrders({
    storeId,
    slug,
    todayWib,
    taxPercent: baseline.tax_percent,
    servicePercent: baseline.service_percent,
    staffList: baseline.staff_list || [],
    menus: insertedMenus,
  });

  if (generatedOrders.length > 0) {
    const orderIdByNumber = new Map<string, string>();

    for (const batch of chunkArray(generatedOrders, 100)) {
      const orderPayload = batch.map(({ items: _items, ...orderRow }) => orderRow);
      const { data: insertedOrders } = await supabase
        .from("orders")
        .insert(orderPayload)
        .select("id, order_number");

      if (insertedOrders) {
        for (const row of insertedOrders as Array<{ id: string; order_number: string }>) {
          orderIdByNumber.set(row.order_number, row.id);
        }
      }
    }

    const allOrderItems = generatedOrders.flatMap((o) => {
      const orderId = orderIdByNumber.get(o.order_number);
      if (!orderId) return [];
      return o.items.map((item) => ({
        order_id: orderId,
        ...item,
      }));
    });

    for (const batch of chunkArray(allOrderItems, 200)) {
      await supabase.from("order_items").insert(batch);
    }
  }

  return true;
}

async function runDemoResetInternal(
  force: boolean
): Promise<DemoResetResult> {
  const todayWib = getJakartaDateString();

  if (!isSupabaseConfigured()) {
    return {
      reset: false,
      skipped: true,
      dateWib: todayWib,
      usedServiceRole: false,
      resetSlugs: [],
    };
  }

  const adminClient = createAdminClient();
  const usedServiceRole = Boolean(adminClient);
  const supabase = adminClient ?? (await createClient());

  try {
    const { claimed, alreadyDone } = await tryClaimDailyLock(
      supabase,
      todayWib,
      force
    );

    if (!claimed || alreadyDone) {
      return {
        reset: false,
        skipped: true,
        dateWib: todayWib,
        usedServiceRole,
        resetSlugs: [],
      };
    }

    // Resolve existing demo-enterprise owner_id so branches inherit the same owner
    const { data: enterpriseMain } = await supabase
      .from("stores")
      .select("owner_id")
      .eq("slug", "demo-enterprise")
      .maybeSingle();

    const enterpriseOwnerId =
      (enterpriseMain as { owner_id?: string | null } | null)?.owner_id ?? null;

    const resetSlugs: string[] = [];
    for (const slug of DEMO_WHITELIST_SLUGS) {
      const ok = await resetSingleDemoStore(
        supabase,
        slug,
        todayWib,
        enterpriseOwnerId
      );
      if (ok) resetSlugs.push(slug);
    }

    return {
      reset: resetSlugs.length > 0,
      skipped: false,
      dateWib: todayWib,
      usedServiceRole,
      resetSlugs,
    };
  } catch (err) {
    return {
      reset: false,
      skipped: false,
      dateWib: todayWib,
      usedServiceRole,
      resetSlugs: [],
      error: err instanceof Error ? err.message : "Gagal reset akun demo.",
    };
  }
}

/**
 * Ensures the whitelisted demo stores ('demo-starter', 'demo-enterprise',
 * 'demo-enterprise-2', 'demo-enterprise-3') are reset at most once per
 * Asia/Jakarta (WIB) calendar day while keeping 'kopi-senja' untouched.
 */
export async function ensureDemoAccountsResetForToday(options?: {
  force?: boolean;
}): Promise<DemoResetResult> {
  const force = Boolean(options?.force);

  if (!force && globalForDemoReset.__mukaroDemoResetPromise) {
    return globalForDemoReset.__mukaroDemoResetPromise;
  }

  const promise = runDemoResetInternal(force).finally(() => {
    globalForDemoReset.__mukaroDemoResetPromise = undefined;
  });

  if (!force) {
    globalForDemoReset.__mukaroDemoResetPromise = promise;
  }

  return promise;
}
