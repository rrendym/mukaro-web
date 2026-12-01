import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { getDemoStoreBundle } from "@/lib/demo-data";

export const DEMO_WHITELIST_SLUGS = [
  "demo-starter",
  "kopi-senja",
  "demo-enterprise",
] as const;

export type DemoWhitelistSlug = (typeof DEMO_WHITELIST_SLUGS)[number];

const DEMO_RESET_SETTINGS_KEY = "demo_reset_last_date";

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

async function tryClaimDailyLock(
  supabase: SupabaseClient,
  todayWib: string,
  force: boolean
): Promise<{ claimed: boolean; alreadyDone: boolean }> {
  // 1. Check & atomically claim via stores.demo_last_reset_date on 'kopi-senja'
  const { data: markerStore, error: markerErr } = await supabase
    .from("stores")
    .select("id, demo_last_reset_date")
    .eq("slug", "kopi-senja")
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
      .eq("slug", "kopi-senja");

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

async function resetSingleDemoStore(
  supabase: SupabaseClient,
  slug: DemoWhitelistSlug,
  todayWib: string
): Promise<boolean> {
  // Strict whitelist double-check
  if (!isWhitelistedDemoSlug(slug)) return false;

  const bundle = getDemoStoreBundle(slug);
  if (!bundle) return false;

  const { store: baseline, categories, menus, vouchers } = bundle;

  const { data: existingStore } = await supabase
    .from("stores")
    .select("id, owner_id")
    .eq("slug", slug)
    .maybeSingle();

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
    business_mode: baseline.business_mode || "fnb",
    wa_number: baseline.wa_number,
    show_wa: baseline.show_wa,
    tax_percent: baseline.tax_percent,
    service_percent: baseline.service_percent,
    is_open: true,
    daily_sales_target: baseline.daily_sales_target,
    cash_drawer_initial: baseline.cash_drawer_initial,
    staff_pin: baseline.staff_pin,
    staff_list: baseline.staff_list || [],
    active_staff_name: baseline.active_staff_name || null,
    plan_tier: baseline.plan_tier || "pro",
    max_outlets: baseline.max_outlets || 1,
    subscription_status: baseline.subscription_status,
    expired_at: baseline.expired_at,
    demo_last_reset_date: todayWib,
  };

  let storeId: string;

  if (existingStore?.id) {
    storeId = existingStore.id;
    const { error: updErr } = await supabase
      .from("stores")
      .update(storePayload)
      .eq("id", storeId)
      .eq("slug", slug);

    if (updErr) {
      // Retry without optional columns if not yet migrated
      const safePayload = { ...storePayload };
      delete safePayload.demo_last_reset_date;
      delete safePayload.business_mode;
      delete safePayload.promo_posters;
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
      delete safePayload.business_mode;
      delete safePayload.promo_posters;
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
    await supabase.from("order_items").delete().in("order_id", orderIds);
    await supabase.from("orders").delete().eq("store_id", storeId);
  }

  // Delete vouchers, menus, categories ONLY for this whitelisted demo storeId
  await supabase.from("vouchers").delete().eq("store_id", storeId);
  await supabase.from("menus").delete().eq("store_id", storeId);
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

  // Re-insert baseline menus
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
    await supabase.from("menus").insert(menuRows);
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

    const resetSlugs: string[] = [];
    for (const slug of DEMO_WHITELIST_SLUGS) {
      const ok = await resetSingleDemoStore(supabase, slug, todayWib);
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
 * Ensures the 3 whitelisted demo stores ('demo-starter', 'kopi-senja', 'demo-enterprise')
 * are reset at most once per Asia/Jakarta (WIB) calendar day.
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
