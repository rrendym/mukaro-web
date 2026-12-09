import { PlanTier, Store } from "@/types/database";

export const TRIAL_DAYS_STANDARD = 14;
export const TRIAL_DAYS_REFERRAL = 28;

export const TRIAL_LIMITS = {
  maxMenus: 20,
  maxActiveVouchers: 2,
  maxStaff: 2,
} as const;

export function getStorePlanTier(
  store: Pick<Store, "plan_tier" | "subscription_status">
): PlanTier {
  if (
    store.plan_tier === "starter" ||
    store.plan_tier === "pro" ||
    store.plan_tier === "enterprise"
  ) {
    return store.plan_tier;
  }
  return "pro";
}

export function getStoreTrialLimits(
  store: Pick<Store, "slug" | "subscription_status">
) {
  const isTrial =
    store.slug !== "kopi-senja" && store.subscription_status === "trial";
  return {
    isTrial,
    maxMenus: isTrial ? TRIAL_LIMITS.maxMenus : Infinity,
    maxActiveVouchers: isTrial ? TRIAL_LIMITS.maxActiveVouchers : Infinity,
    maxStaff: isTrial ? TRIAL_LIMITS.maxStaff : Infinity,
  };
}

export interface SubscriptionCheckResult {
  isExpired: boolean;
  isTrial: boolean;
  daysRemaining: number;
  expiredAtDate: Date | null;
  formattedExpiredAt: string;
}

const DEMO_STORE_SLUGS = new Set([
  "kopi-senja",
  "demo-starter",
  "demo-enterprise",
  "demo-enterprise-2",
  "demo-enterprise-3",
  "resto",
]);

export type TenantClassificationOverride = "demo" | "real";

export function isDemoStoreSlug(slug: string): boolean {
  const normalized = slug.trim().toLowerCase();
  return (
    DEMO_STORE_SLUGS.has(normalized) ||
    normalized.startsWith("demo-") ||
    normalized.endsWith("-demo") ||
    normalized.includes("-demo-") ||
    normalized.startsWith("test-") ||
    normalized.endsWith("-test")
  );
}

export function isDemoStoreRecord(
  store: Pick<Store, "slug" | "name"> & {
    demo_last_reset_date?: string | null;
  },
  ownerEmail?: string | null
): boolean {
  if (isDemoStoreSlug(store.slug)) return true;
  if (store.demo_last_reset_date) return true;

  const lowerName = (store.name || "").toLowerCase();
  if (
    lowerName.includes("demo") ||
    lowerName.includes("uji coba") ||
    lowerName.includes("testing")
  ) {
    return true;
  }

  const lowerEmail = (ownerEmail || "").trim().toLowerCase();
  if (lowerEmail === "mafiastore99@gmail.com") {
    return true;
  }

  return false;
}

export function resolveIsDemoOrInternalTenant(
  store: Pick<Store, "id" | "slug" | "name"> & {
    demo_last_reset_date?: string | null;
  },
  options?: {
    ownerEmail?: string | null;
    adminEmail?: string | null;
    overrides?: Record<string, TenantClassificationOverride>;
  }
): { isDemo: boolean; isInternal: boolean } {
  const ownerEmail = (options?.ownerEmail || "").trim().toLowerCase();
  const adminEmail = (options?.adminEmail || "").trim().toLowerCase();
  const isInternal = Boolean(adminEmail) && ownerEmail === adminEmail;

  const override =
    options?.overrides?.[store.id] ?? options?.overrides?.[store.slug];
  if (override === "real") {
    return { isDemo: false, isInternal: false };
  }
  if (override === "demo") {
    return { isDemo: true, isInternal };
  }

  return {
    isDemo: isDemoStoreRecord(store, ownerEmail),
    isInternal,
  };
}

/**
 * Checks whether a store's SaaS subscription is active or expired.
 * Demo stores ('kopi-senja', 'demo-starter', 'demo-enterprise') remain accessible unless explicitly set to 'expired'.
 */
export function checkStoreSubscription(
  store: Pick<Store, "slug" | "subscription_status" | "expired_at">
): SubscriptionCheckResult {
  const expiredAtDate = store.expired_at ? new Date(store.expired_at) : null;
  const formattedExpiredAt = expiredAtDate
    ? expiredAtDate.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  const diffMs =
    expiredAtDate && !Number.isNaN(expiredAtDate.getTime())
      ? expiredAtDate.getTime() - Date.now()
      : 0;
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const isTrial = store.subscription_status === "trial";

  if (DEMO_STORE_SLUGS.has(store.slug) && store.subscription_status !== "expired") {
    return {
      isExpired: false,
      isTrial,
      daysRemaining: isTrial ? Math.max(1, daysRemaining || 14) : 365,
      expiredAtDate,
      formattedExpiredAt,
    };
  }

  const isDateExpired =
    expiredAtDate !== null &&
    !Number.isNaN(expiredAtDate.getTime()) &&
    expiredAtDate.getTime() < Date.now();

  const isExpired = store.subscription_status === "expired" || isDateExpired;

  return {
    isExpired,
    isTrial,
    daysRemaining,
    expiredAtDate,
    formattedExpiredAt,
  };
}
