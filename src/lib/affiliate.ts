import {
  AffiliateCommission,
  AffiliateProfile,
  PlanTier,
} from "@/types/database";

export type AffiliateBillingCycle = "monthly" | "semiannual" | "yearly";

export const AFFILIATE_COMMISSION_RATE = 0.3;

export const AFFILIATE_COMMISSION_CAPS: Record<
  AffiliateBillingCycle,
  number | null
> = {
  monthly: null,
  semiannual: 100_000,
  yearly: 200_000,
};

export const PLAN_TOTAL_PRICES: Record<
  PlanTier,
  Record<AffiliateBillingCycle, number>
> = {
  starter: {
    monthly: 49_000,
    semiannual: 249_000,
    yearly: 468_000,
  },
  pro: {
    monthly: 99_000,
    semiannual: 504_000,
    yearly: 948_000,
  },
  enterprise: {
    monthly: 199_000,
    semiannual: 1_014_000,
    yearly: 1_908_000,
  },
};

/**
 * Calculates one-time first-transaction affiliate commission (30% of initial payment),
 * capped at Rp 100.000 for 6-month plans and Rp 200.000 for 1-year plans.
 */
export function calculateAffiliateCommission(
  plan: PlanTier,
  cycle: AffiliateBillingCycle = "monthly"
): number {
  const totalPaid = PLAN_TOTAL_PRICES[plan][cycle];
  const rawCommission = Math.round(totalPaid * AFFILIATE_COMMISSION_RATE);
  const cap = AFFILIATE_COMMISSION_CAPS[cycle];
  return cap !== null ? Math.min(rawCommission, cap) : rawCommission;
}

export function normalizeAffiliatePhone(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export function isSelfReferralCommission(
  commission: AffiliateCommission,
  partner?: Pick<AffiliateProfile, "user_id" | "whatsapp"> | null
): boolean {
  if (commission.status === "invalid_self_referral") return true;
  if (!partner) return false;

  if (
    commission.stores?.owner_id &&
    commission.stores.owner_id === partner.user_id
  ) {
    return true;
  }

  const partnerWa = normalizeAffiliatePhone(partner.whatsapp);
  const storeWa = normalizeAffiliatePhone(commission.stores?.wa_number);
  if (partnerWa && storeWa && partnerWa === storeWa) {
    return true;
  }

  return false;
}
