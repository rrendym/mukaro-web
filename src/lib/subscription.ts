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
]);

export function isDemoStoreSlug(slug: string): boolean {
  return DEMO_STORE_SLUGS.has(slug);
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
