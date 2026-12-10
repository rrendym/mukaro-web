"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ExternalLink,
  Lock,
  Unlock,
  CalendarPlus,
  Loader2,
  Building2,
  Handshake,
  CheckCircle2,
  TrendingUp,
  Users,
  Clock,
  Wallet,
  MessageCircle,
  Megaphone,
  Save,
  AlertTriangle,
  Search,
  X,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import {
  AffiliateCommission,
  AffiliateProfile,
  PlanTier,
  Store,
  SubscriptionStatus,
} from "@/types/database";
import { MukaroLogo } from "@/components/MukaroLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { createClient } from "@/lib/supabase/client";
import { formatRupiah } from "@/lib/format";
import {
  DEFAULT_LANDING_PROMO,
  LANDING_PROMO_KEY,
  LandingPromoConfig,
} from "@/lib/promo-settings";
import {
  AffiliateSettingsConfig,
  DEFAULT_AFFILIATE_SETTINGS,
} from "@/lib/affiliate-settings";
import { AffiliateManagementPanel } from "./AffiliateManagementPanel";
import { SuperadminAnalyticsPanel } from "./SuperadminAnalyticsPanel";
import {
  AffiliateBillingCycle,
  calculateAffiliateCommission,
  isSelfReferralCommission,
  normalizeAffiliatePhone,
} from "@/lib/affiliate";
import {
  resolveIsDemoOrInternalTenant,
  TenantClassificationOverride,
} from "@/lib/subscription";

const TENANT_OVERRIDES_KEY = "superadmin_tenant_classifications";
const ARCHIVED_TENANTS_KEY = "superadmin_archived_tenants";

const PLAN_MRR_BY_CYCLE: Record<
  PlanTier,
  Record<AffiliateBillingCycle, number>
> = {
  starter: {
    monthly: 49000,
    semiannual: 41500,
    yearly: 34000,
  },
  pro: {
    monthly: 99000,
    semiannual: 84000,
    yearly: 69000,
  },
  enterprise: {
    monthly: 199000,
    semiannual: 169000,
    yearly: 139000,
  },
};

function inferBillingCycleFromDays(daysRemaining: number): AffiliateBillingCycle {
  if (daysRemaining > 185) return "yearly";
  if (daysRemaining > 95) return "semiannual";
  return "monthly";
}

function formatWaPhone(raw: string | null | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  return `62${digits}`;
}

export function SuperadminClient({
  initialStores,
  initialProfiles = [],
  initialCommissions = [],
  menuCounts = {},
  orderCounts = {},
  ownerEmails = {},
  initialTenantOverrides = {},
  initialArchivedTenants = {},
  initialPromoConfig = DEFAULT_LANDING_PROMO,
  initialAffiliateSettings = DEFAULT_AFFILIATE_SETTINGS,
  adminEmail,
}: {
  initialStores: Store[];
  initialProfiles?: AffiliateProfile[];
  initialCommissions?: AffiliateCommission[];
  menuCounts?: Record<string, number>;
  orderCounts?: Record<string, number>;
  ownerEmails?: Record<string, string>;
  initialTenantOverrides?: Record<string, TenantClassificationOverride>;
  initialArchivedTenants?: Record<string, string>;
  initialPromoConfig?: LandingPromoConfig;
  initialAffiliateSettings?: AffiliateSettingsConfig;
  adminEmail: string;
}) {
  const [tenantOverrides, setTenantOverrides] = useState<
    Record<string, TenantClassificationOverride>
  >(initialTenantOverrides);
  const [archivedTenants, setArchivedTenants] = useState<
    Record<string, string>
  >(initialArchivedTenants);
  const [archiveConfirmTarget, setArchiveConfirmTarget] = useState<{
    lead: Store;
    groupStores: Store[];
  } | null>(null);
  const [activeTab, setActiveTab] = useState<"tenants" | "affiliate" | "promo">(
    "tenants"
  );
  const [tenantFilter, setTenantFilter] = useState<
    "all" | "expiring" | "expired" | "no_menu"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | PlanTier>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | SubscriptionStatus | "archived"
  >("all");
  const [demoFilter, setDemoFilter] = useState<"all" | "real_only" | "demo_only">(
    "all"
  );
  const [stores, setStores] = useState<Store[]>(initialStores);
  const [profiles, setProfiles] =
    useState<AffiliateProfile[]>(initialProfiles);
  const [commissions, setCommissions] =
    useState<AffiliateCommission[]>(initialCommissions);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [refreshingStores, setRefreshingStores] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(() =>
    new Date().toLocaleTimeString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  );

  const refreshStoresFromServer = useCallback(async () => {
    setRefreshingStores(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("stores")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) {
        setStores(data as Store[]);
      }
      setNowMs(Date.now());
      setLastSyncedAt(
        new Date().toLocaleTimeString("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    } finally {
      setRefreshingStores(false);
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("superadmin-stores-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "stores" },
        () => {
          void refreshStoresFromServer();
        }
      )
      .subscribe();

    const pollTimer = window.setInterval(() => {
      void refreshStoresFromServer();
    }, 30000);

    return () => {
      window.clearInterval(pollTimer);
      void supabase.removeChannel(channel);
    };
  }, [refreshStoresFromServer]);

  // Promo & Popup CMS State
  const [promoConfig, setPromoConfig] =
    useState<LandingPromoConfig>(initialPromoConfig);
  const [savingPromo, setSavingPromo] = useState(false);
  const [promoSavedMsg, setPromoSavedMsg] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Group stores by owner_id (unowned stores stay separate by store.id)
  const ownerGroups = useMemo(() => {
    const map = new Map<string, Store[]>();
    for (const s of stores) {
      const key = s.owner_id || `unowned:${s.id}`;
      const list = map.get(key) || [];
      list.push(s);
      map.set(key, list);
    }
    return Array.from(map.entries()).map(([groupKey, groupStores]) => {
      const primaryStore = groupStores[0];
      const totalMenus = groupStores.reduce(
        (sum, st) => sum + (menuCounts[st.id] || 0),
        0
      );
      const totalOrders = groupStores.reduce(
        (sum, st) => sum + (orderCounts[st.id] || 0),
        0
      );
      const expMs = new Date(primaryStore.expired_at).getTime();
      const daysRemaining = Math.ceil((expMs - nowMs) / (1000 * 60 * 60 * 24));
      const isExpired =
        primaryStore.subscription_status === "expired" || daysRemaining < 0;
      const isExpiringSoon =
        !isExpired && daysRemaining >= 0 && daysRemaining <= 3;
      const ownerEmail = primaryStore.owner_id
        ? ownerEmails[primaryStore.owner_id] || ""
        : "";
      const classifications = groupStores.map((st) =>
        resolveIsDemoOrInternalTenant(st, {
          ownerEmail,
          adminEmail,
          overrides: tenantOverrides,
        })
      );
      const isInternalAccount = classifications.some((c) => c.isInternal);
      const isDemoTenant = classifications.some((c) => c.isDemo);
      const isArchived = groupStores.every((st) =>
        Boolean(archivedTenants[st.id])
      );

      return {
        groupKey,
        ownerId: primaryStore?.owner_id || null,
        ownerEmail,
        primaryStore,
        stores: groupStores,
        totalMenus,
        totalOrders,
        daysRemaining,
        isExpired,
        isExpiringSoon,
        isDemoTenant,
        isInternalAccount,
        isArchived,
      };
    });
  }, [
    stores,
    menuCounts,
    orderCounts,
    ownerEmails,
    tenantOverrides,
    archivedTenants,
    adminEmail,
    nowMs,
  ]);

  const profileMap = useMemo(() => {
    const m = new Map<string, AffiliateProfile>();
    for (const p of profiles) {
      m.set(p.user_id, p);
    }
    return m;
  }, [profiles]);

  // SaaS Financial KPIs: strictly exclude demo, internal, trial, and expired accounts
  const saasKpis = useMemo(() => {
    let mrr = 0;
    let activePaidCount = 0;
    let trialCount = 0;

    for (const g of ownerGroups) {
      if (g.isArchived || g.isDemoTenant || g.isInternalAccount || g.isExpired) continue;
      if (g.primaryStore.subscription_status === "active") {
        activePaidCount += 1;
        const plan = (g.primaryStore.plan_tier || "pro") as PlanTier;
        const cycle = inferBillingCycleFromDays(g.daysRemaining);
        mrr += PLAN_MRR_BY_CYCLE[plan]?.[cycle] ?? 99000;
      } else if (g.primaryStore.subscription_status === "trial") {
        trialCount += 1;
      }
    }

    const pendingPayoutTotal = commissions
      .filter((c) => {
        const partner = profileMap.get(c.referrer_user_id);
        return c.status !== "paid" && !isSelfReferralCommission(c, partner);
      })
      .reduce((sum, c) => sum + Number(c.commission_amount || 0), 0);

    const availablePayoutTotal = commissions
      .filter((c) => {
        const partner = profileMap.get(c.referrer_user_id);
        return (
          c.status === "available" && !isSelfReferralCommission(c, partner)
        );
      })
      .reduce((sum, c) => sum + Number(c.commission_amount || 0), 0);

    return {
      mrr,
      activePaidCount,
      trialCount,
      pendingPayoutTotal,
      availablePayoutTotal,
    };
  }, [ownerGroups, commissions, profileMap]);

  const filterCounts = useMemo(() => {
    const activeList = ownerGroups.filter((g) => !g.isArchived);
    return {
      all: activeList.length,
      expiring: activeList.filter((g) => g.isExpiringSoon).length,
      expired: activeList.filter((g) => g.isExpired).length,
      no_menu: activeList.filter((g) => g.totalMenus === 0).length,
      archived: ownerGroups.filter((g) => g.isArchived).length,
    };
  }, [ownerGroups]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return ownerGroups.filter((g) => {
      if (statusFilter === "archived") {
        if (!g.isArchived) return false;
      } else {
        if (g.isArchived) return false;
      }

      if (tenantFilter === "expiring" && !g.isExpiringSoon) return false;
      if (tenantFilter === "expired" && !g.isExpired) return false;
      if (tenantFilter === "no_menu" && g.totalMenus !== 0) return false;

      if (planFilter !== "all") {
        const tier = (g.primaryStore.plan_tier || "pro") as PlanTier;
        if (tier !== planFilter) return false;
      }

      if (statusFilter !== "all" && statusFilter !== "archived") {
        if (statusFilter === "expired") {
          if (!g.isExpired) return false;
        } else {
          if (g.isExpired || g.primaryStore.subscription_status !== statusFilter) {
            return false;
          }
        }
      }

      if (demoFilter === "real_only" && g.isDemoTenant) return false;
      if (demoFilter === "demo_only" && !g.isDemoTenant) return false;

      if (q) {
        const emailMatch = g.ownerEmail.toLowerCase().includes(q);
        const branchMatch = g.stores.some(
          (st) =>
            st.name.toLowerCase().includes(q) ||
            st.slug.toLowerCase().includes(q) ||
            (st.wa_number || "").toLowerCase().includes(q)
        );
        if (!emailMatch && !branchMatch) return false;
      }

      return true;
    });
  }, [
    ownerGroups,
    tenantFilter,
    searchQuery,
    planFilter,
    statusFilter,
    demoFilter,
  ]);

  const activateReferralCommissionIfNeeded = async (
    supabase: ReturnType<typeof createClient>,
    targetStores: Store[],
    cycle: AffiliateBillingCycle = "monthly"
  ) => {
    for (const st of targetStores) {
      const existing = commissions.find((c) => c.referred_store_id === st.id);
      const plan = (st.plan_tier || "pro") as PlanTier;

      if (existing && existing.status === "pending_trial") {
        const refProfile = profileMap.get(existing.referrer_user_id);
        const selfRef =
          isSelfReferralCommission(existing, refProfile) ||
          (refProfile &&
            (refProfile.user_id === st.owner_id ||
              (normalizeAffiliatePhone(refProfile.whatsapp) !== "" &&
                normalizeAffiliatePhone(refProfile.whatsapp) ===
                  normalizeAffiliatePhone(st.wa_number))));

        const calculatedAmount = selfRef
          ? 0
          : calculateAffiliateCommission(plan, cycle);

        const { data: updatedComm } = await supabase
          .from("affiliate_commissions")
          .update(
            selfRef
              ? { status: "invalid_self_referral", commission_amount: 0 }
              : {
                  status: "available",
                  plan_name: plan,
                  commission_amount: calculatedAmount,
                }
          )
          .eq("id", existing.id)
          .select(
            "*, stores(id, name, slug, owner_id, wa_number, subscription_status, plan_tier, expired_at)"
          )
          .single();
        if (updatedComm) {
          setCommissions((prev) =>
            prev.map((c) =>
              c.id === existing.id ? (updatedComm as AffiliateCommission) : c
            )
          );
        }
      } else if (!existing && st.referred_by_code) {
        const refProfile = profiles.find(
          (p) =>
            p.referral_code.toUpperCase() ===
            st.referred_by_code?.toUpperCase()
        );
        if (refProfile) {
          const selfRef =
            refProfile.user_id === st.owner_id ||
            (normalizeAffiliatePhone(refProfile.whatsapp) !== "" &&
              normalizeAffiliatePhone(refProfile.whatsapp) ===
                normalizeAffiliatePhone(st.wa_number));
          const amt = selfRef ? 0 : calculateAffiliateCommission(plan, cycle);
          const { data: insertedComm } = await supabase
            .from("affiliate_commissions")
            .insert({
              referrer_user_id: refProfile.user_id,
              referred_store_id: st.id,
              plan_name: plan,
              commission_amount: amt,
              status: selfRef ? "invalid_self_referral" : "available",
            })
            .select(
              "*, stores(id, name, slug, owner_id, wa_number, subscription_status, plan_tier, expired_at)"
            )
            .single();
          if (insertedComm) {
            setCommissions((prev) => [
              insertedComm as AffiliateCommission,
              ...prev,
            ]);
          }
        }
      }
    }
  };

  const handleExtendGroup = async (
    groupStores: Store[],
    ownerId: string | null,
    days: number,
    cycle: AffiliateBillingCycle
  ) => {
    const lead = groupStores[0];
    setBusyId(lead.id);
    setError(null);
    setSuccessMsg(null);

    const base =
      new Date(lead.expired_at) > new Date()
        ? new Date(lead.expired_at)
        : new Date();
    const nextExpired = new Date(
      base.getTime() + days * 24 * 60 * 60 * 1000
    ).toISOString();

    const supabase = createClient();
    const query = supabase
      .from("stores")
      .update({
        subscription_status: "active",
        expired_at: nextExpired,
      });

    const { data, error: err } = ownerId
      ? await query.eq("owner_id", ownerId).select("*")
      : await query.eq("id", lead.id).select("*");

    if (err) {
      setError(err.message);
    } else if (data) {
      const updatedMap = new Map((data as Store[]).map((s) => [s.id, s]));
      setStores((prev) => prev.map((s) => updatedMap.get(s.id) || s));
      await activateReferralCommissionIfNeeded(
        supabase,
        data as Store[],
        cycle
      );
      const cycleLabel =
        cycle === "yearly"
          ? "+1 Tahun"
          : cycle === "semiannual"
            ? "+6 Bulan"
            : "+30 Hari";
      setSuccessMsg(
        `Masa aktif ${lead.name} berhasil diperpanjang (${cycleLabel}).`
      );
    }
    setBusyId(null);
  };

  const handleChangePlanGroup = async (
    lead: Store,
    ownerId: string | null,
    nextPlan: PlanTier
  ) => {
    setBusyId(lead.id);
    setError(null);
    setSuccessMsg(null);

    const supabase = createClient();
    const currentMax = lead.max_outlets || 1;
    const nextMax =
      nextPlan === "enterprise" ? Math.max(3, currentMax) : currentMax;

    const query = supabase
      .from("stores")
      .update({ plan_tier: nextPlan, max_outlets: nextMax });

    const { data, error: err } = ownerId
      ? await query.eq("owner_id", ownerId).select("*")
      : await query.eq("id", lead.id).select("*");

    if (err) {
      setError(err.message);
    } else if (data) {
      const updatedMap = new Map((data as Store[]).map((s) => [s.id, s]));
      setStores((prev) => prev.map((s) => updatedMap.get(s.id) || s));
      setSuccessMsg(
        `Paket ${lead.name} berhasil diubah ke ${nextPlan.toUpperCase()}.`
      );
    }
    setBusyId(null);
  };

  const handleToggleLockGroup = async (
    groupStores: Store[],
    ownerId: string | null
  ) => {
    const lead = groupStores[0];
    setBusyId(lead.id);
    setError(null);
    const nextStatus: SubscriptionStatus =
      lead.subscription_status === "expired" ? "active" : "expired";

    const supabase = createClient();
    const query = supabase
      .from("stores")
      .update({ subscription_status: nextStatus });

    const { data, error: err } = ownerId
      ? await query.eq("owner_id", ownerId).select("*")
      : await query.eq("id", lead.id).select("*");

    if (err) {
      setError(err.message);
    } else if (data) {
      const updatedMap = new Map((data as Store[]).map((s) => [s.id, s]));
      setStores((prev) => prev.map((s) => updatedMap.get(s.id) || s));
      if (nextStatus === "active") {
        await activateReferralCommissionIfNeeded(supabase, data as Store[]);
      }
    }
    setBusyId(null);
  };

  const handleUpdateMaxOutlets = async (
    lead: Store,
    ownerId: string | null,
    nextMax: number
  ) => {
    setBusyId(lead.id);
    setError(null);
    const supabase = createClient();
    const safeMax = Math.max(1, nextMax);
    const nextPlan: PlanTier =
      safeMax > 1 ? "enterprise" : (lead.plan_tier as PlanTier) || "pro";

    const query = supabase
      .from("stores")
      .update({ max_outlets: safeMax, plan_tier: nextPlan });

    const { data, error: err } = ownerId
      ? await query.eq("owner_id", ownerId).select("*")
      : await query.eq("id", lead.id).select("*");

    if (err) {
      setError(err.message);
    } else if (data) {
      const updatedMap = new Map((data as Store[]).map((s) => [s.id, s]));
      setStores((prev) => prev.map((s) => updatedMap.get(s.id) || s));
    }
    setBusyId(null);
  };

  const handleToggleTenantClassification = async (
    groupStores: Store[],
    currentlyDemoOrInternal: boolean
  ) => {
    const lead = groupStores[0];
    const nextClassification: TenantClassificationOverride =
      currentlyDemoOrInternal ? "real" : "demo";
    const nextOverrides: Record<string, TenantClassificationOverride> = {
      ...tenantOverrides,
    };
    for (const st of groupStores) {
      nextOverrides[st.id] = nextClassification;
    }

    setBusyId(lead.id);
    setError(null);
    setSuccessMsg(null);
    setTenantOverrides(nextOverrides);

    const supabase = createClient();
    const { error: upsertErr } = await supabase.from("app_settings").upsert(
      {
        key: TENANT_OVERRIDES_KEY,
        value: nextOverrides,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (upsertErr) {
      setTenantOverrides(tenantOverrides);
      setError(upsertErr.message);
    } else {
      setSuccessMsg(
        `${lead.name} ditandai sebagai akun ${
          nextClassification === "real" ? "REAL" : "DEMO / TESTING"
        }.`
      );
    }
    setBusyId(null);
  };

  const handleArchiveOrRestoreGroup = async (
    groupStores: Store[],
    shouldArchive: boolean
  ) => {
    const lead = groupStores[0];
    const nextArchived: Record<string, string> = { ...archivedTenants };
    const nowIso = new Date().toISOString();

    for (const st of groupStores) {
      if (shouldArchive) {
        nextArchived[st.id] = nowIso;
      } else {
        delete nextArchived[st.id];
      }
    }

    setBusyId(lead.id);
    setError(null);
    setSuccessMsg(null);
    setArchivedTenants(nextArchived);

    const supabase = createClient();
    const { error: upsertErr } = await supabase.from("app_settings").upsert(
      {
        key: ARCHIVED_TENANTS_KEY,
        value: nextArchived,
        updated_at: nowIso,
      },
      { onConflict: "key" }
    );

    if (upsertErr) {
      setArchivedTenants(archivedTenants);
      setError(upsertErr.message);
    } else {
      setSuccessMsg(
        shouldArchive
          ? `${lead.name} berhasil diarsipkan dan disembunyikan dari daftar aktif.`
          : `${lead.name} berhasil dipulihkan ke daftar aktif.`
      );
    }
    setArchiveConfirmTarget(null);
    setBusyId(null);
  };

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPromo(true);
    setPromoSavedMsg(null);
    setError(null);

    const supabase = createClient();
    const { error: upsertErr } = await supabase.from("app_settings").upsert(
      {
        key: LANDING_PROMO_KEY,
        value: promoConfig,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );

    if (upsertErr) {
      setError(upsertErr.message);
    } else {
      setPromoSavedMsg("Pengaturan popup promosi berhasil disimpan!");
    }
    setSavingPromo(false);
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#E0F2FE_0%,#F0F9FF_38%,#FFFFFF_100%)] dark:bg-none dark:bg-[#090D16] text-[#0F172A] dark:text-slate-100">
      <header className="animate-nav-enter bg-white/85 dark:bg-[#111827]/90 backdrop-blur-md border-b border-sky-200/70 dark:border-slate-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MukaroLogo size="sm" showDomain />
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Superadmin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-mono text-slate-500 dark:text-slate-400">
              {adminEmail}
            </span>
            <ThemeToggle />
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition"
            >
              Beranda
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-slate-900 dark:text-slate-100">
              Manajemen Tenant &amp; Affiliate
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kelola seluruh toko terdaftar, kuota cabang Multi-Outlet, dan
              pencairan komisi partner.
            </p>
          </div>

          <div className="inline-flex flex-wrap p-1 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("tenants")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === "tenants"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Tenant &amp; Outlet ({stores.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("affiliate")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === "affiliate"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Affiliate &amp; Payout ({commissions.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("promo")}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
                activeTab === "promo"
                  ? "bg-[#2563EB] text-white"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Banner Promo</span>
            </button>
          </div>
        </div>

        {/* 1. SaaS Financial KPIs (MRR & Payout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger">
          <div className="bg-white dark:bg-[#111827] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Estimasi MRR Bulanan</span>
              <TrendingUp className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {formatRupiah(saasKpis.mrr)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Dari {saasKpis.activePaidCount} akun berbayar aktif
            </p>
          </div>

          <div className="bg-white dark:bg-[#111827] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Merchant Aktif Berbayar</span>
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {saasKpis.activePaidCount}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              Starter / Pro / Enterprise
            </p>
          </div>

          <div className="bg-white dark:bg-[#111827] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Merchant Masa Trial</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {saasKpis.trialCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {filterCounts.expiring} akan habis ≤ 3 hari
            </p>
          </div>

          <div className="bg-white dark:bg-[#111827] rounded-2xl p-4 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span>Pending Payout Affiliate</span>
              <Wallet className="w-4 h-4 text-purple-500" />
            </div>
            <p className="text-xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {formatRupiah(saasKpis.pendingPayoutTotal)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Siap transfer: {formatRupiah(saasKpis.availablePayoutTotal)}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-xs text-rose-700 font-semibold">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMsg}
            </span>
            <button
              type="button"
              onClick={() => setSuccessMsg(null)}
              className="text-emerald-700/70 hover:text-emerald-900 dark:hover:text-emerald-100"
              aria-label="Tutup"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {activeTab === "tenants" && (
          <div className="space-y-4">
            {/* Trend Chart, Real Revenue Breakdown & Real-Time Registration Log */}
            <SuperadminAnalyticsPanel
              stores={stores}
              ownerGroups={ownerGroups}
              ownerEmails={ownerEmails}
              tenantOverrides={tenantOverrides}
              archivedTenants={archivedTenants}
              adminEmail={adminEmail}
              nowMs={nowMs}
              refreshing={refreshingStores}
              lastSyncedAt={lastSyncedAt}
              onRefresh={refreshStoresFromServer}
            />

            {/* Quick Filter Tabs + Search & Dropdown Filters */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: "all", label: `Semua (${filterCounts.all})` },
                  {
                    key: "expiring",
                    label: `Akan Habis ≤ 3 Hari (${filterCounts.expiring})`,
                  },
                  { key: "expired", label: `Expired (${filterCounts.expired})` },
                  {
                    key: "no_menu",
                    label: `Belum Input Menu (${filterCounts.no_menu})`,
                  },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() =>
                      setTenantFilter(
                        tab.key as "all" | "expiring" | "expired" | "no_menu"
                      )
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      tenantFilter === tab.key
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#2563EB]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="bg-white dark:bg-[#111827] rounded-2xl p-3.5 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <div className="sm:col-span-5 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama toko, slug URL, WA, atau email owner..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#090D16] text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Hapus pencarian"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <select
                    value={planFilter}
                    onChange={(e) =>
                      setPlanFilter(e.target.value as "all" | PlanTier)
                    }
                    aria-label="Filter paket"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#090D16] text-xs font-semibold focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">Semua Paket</option>
                    <option value="starter">Starter</option>
                    <option value="pro">Pro</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as
                          | "all"
                          | SubscriptionStatus
                          | "archived"
                      )
                    }
                    aria-label="Filter status"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#090D16] text-xs font-semibold focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Active</option>
                    <option value="trial">Trial</option>
                    <option value="expired">Expired</option>
                    <option value="archived">
                      Arsip ({filterCounts.archived})
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <select
                    value={demoFilter}
                    onChange={(e) =>
                      setDemoFilter(
                        e.target.value as "all" | "real_only" | "demo_only"
                      )
                    }
                    aria-label="Filter akun demo"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-[#090D16] text-xs font-semibold focus:outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">Semua Tenant (Termasuk Demo)</option>
                    <option value="real_only">Hanya Tenant Real</option>
                    <option value="demo_only">Hanya Akun Demo</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Grouped Owner / Store List */}
            <div className="space-y-4">
              {filteredGroups.length === 0 ? (
                <div className="bg-white dark:bg-[#111827] rounded-2xl p-8 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                  Tidak ada merchant pada filter ini.
                </div>
              ) : (
                filteredGroups.map(
                  ({
                    groupKey,
                    ownerId,
                    ownerEmail,
                    primaryStore,
                    stores: groupStores,
                    totalMenus,
                    totalOrders,
                    daysRemaining,
                    isExpired,
                    isExpiringSoon,
                    isDemoTenant,
                    isInternalAccount,
                    isArchived,
                  }) => {
                    const currentMax = primaryStore.max_outlets || 1;
                    const expiredDateStr = new Date(
                      primaryStore.expired_at
                    ).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    });

                    const waPhone = formatWaPhone(primaryStore.wa_number);
                    const waText = encodeURIComponent(
                      `Halo Kak ${primaryStore.name}, masa aktif paket Mukaro untuk outlet *${primaryStore.name}* (${expiredDateStr}) ${
                        isExpired
                          ? "sudah berakhir"
                          : `tinggal ${Math.max(0, daysRemaining)} hari lagi`
                      }. Yuk perpanjang agar sistem QR Self-Order & Kasir POS tetap berjalan lancar!`
                    );
                    const waFollowUpUrl = waPhone
                      ? `https://wa.me/${waPhone}?text=${waText}`
                      : `https://wa.me/?text=${waText}`;

                    const onboardingBadge =
                      totalOrders > 0
                        ? {
                            label: `Aktif Transaksi (${totalOrders})`,
                            cls: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300",
                          }
                        : totalMenus > 0
                          ? {
                              label: `Menu Siap (${totalMenus}), Belum Order`,
                              cls: "bg-blue-50 dark:bg-blue-950/60 text-[#2563EB]",
                            }
                          : {
                              label: "Belum Input Menu",
                              cls: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300",
                            };

                    return (
                      <div
                        key={groupKey}
                        className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                {primaryStore.name}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300">
                                {groupStores.length} / {currentMax} Cabang
                              </span>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold uppercase text-slate-700 dark:text-slate-300">
                                {(primaryStore.plan_tier || "pro").toUpperCase()}
                              </span>
                              {isDemoTenant && (
                                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold uppercase">
                                  DEMO
                                </span>
                              )}
                              {isArchived && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-extrabold uppercase">
                                  ARSIP
                                </span>
                              )}
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  isExpired
                                    ? "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300"
                                    : primaryStore.subscription_status ===
                                        "trial"
                                      ? "bg-blue-50 dark:bg-blue-950/60 text-[#2563EB]"
                                      : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                                }`}
                              >
                                {primaryStore.subscription_status}
                              </span>

                              {/* Expiry Alert Badge */}
                              {isExpired ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                                  <AlertTriangle className="w-3 h-3" />
                                  Expired
                                </span>
                              ) : isExpiringSoon ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-[10px] font-mono font-bold">
                                  <AlertTriangle className="w-3 h-3" />
                                  {daysRemaining === 0
                                    ? "Habis Hari Ini"
                                    : `H-${daysRemaining}`}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-mono font-semibold">
                                  H-{daysRemaining}
                                </span>
                              )}

                              {/* Onboarding Health Badge */}
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${onboardingBadge.cls}`}
                              >
                                {onboardingBadge.label}
                              </span>

                              {primaryStore.referred_by_code && (
                                <span className="px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 text-[10px] font-mono uppercase font-bold">
                                  Ref: {primaryStore.referred_by_code.trim().toUpperCase()}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Jatuh tempo:{" "}
                              <strong className="text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                                {expiredDateStr}
                              </strong>
                              {primaryStore.wa_number && (
                                <span className="ml-2 font-mono text-slate-500 dark:text-slate-400">
                                  • WA: {primaryStore.wa_number}
                                </span>
                              )}
                              {ownerEmail && (
                                <span className="ml-2 font-mono text-slate-500 dark:text-slate-400">
                                  • {ownerEmail}
                                </span>
                              )}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {/* 1-Click Follow-Up WA */}
                            <a
                              href={waFollowUpUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3.5 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Follow Up WA</span>
                            </a>

                            {/* Quick Toggle Demo / Real */}
                            <button
                              type="button"
                              disabled={busyId === primaryStore.id}
                              onClick={() =>
                                handleToggleTenantClassification(
                                  groupStores,
                                  isDemoTenant || isInternalAccount
                                )
                              }
                              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                isDemoTenant || isInternalAccount
                                  ? "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 hover:bg-amber-100"
                                  : "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                              }`}
                              title="Ubah klasifikasi tenant antara Demo/Testing dan Real"
                            >
                              {isDemoTenant || isInternalAccount
                                ? "Tandai Real"
                                : "Tandai Demo"}
                            </button>

                            {/* Plan Tier Switcher */}
                            <select
                              value={(primaryStore.plan_tier || "pro") as PlanTier}
                              disabled={busyId === primaryStore.id}
                              onChange={(e) =>
                                handleChangePlanGroup(
                                  primaryStore,
                                  ownerId,
                                  e.target.value as PlanTier
                                )
                              }
                              aria-label="Ganti paket tenant"
                              className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-xs font-semibold"
                            >
                              <option value="starter">Paket Starter</option>
                              <option value="pro">Paket Pro</option>
                              <option value="enterprise">Paket Enterprise</option>
                            </select>

                            {/* Max Outlets Selector */}
                            <select
                              value={currentMax}
                              disabled={busyId === primaryStore.id}
                              onChange={(e) =>
                                handleUpdateMaxOutlets(
                                  primaryStore,
                                  ownerId,
                                  Number(e.target.value)
                                )
                              }
                              aria-label="Kuota maksimal outlet"
                              className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-xs font-semibold"
                            >
                              {[1, 3, 5, 10, 20].map((n) => (
                                <option key={n} value={n}>
                                  Max {n} Cabang
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              disabled={busyId === primaryStore.id}
                              onClick={() =>
                                handleExtendGroup(
                                  groupStores,
                                  ownerId,
                                  30,
                                  "monthly"
                                )
                              }
                              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              <span>+30 Hari</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === primaryStore.id}
                              onClick={() =>
                                handleExtendGroup(
                                  groupStores,
                                  ownerId,
                                  180,
                                  "semiannual"
                                )
                              }
                              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              <span>+6 Bulan</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === primaryStore.id}
                              onClick={() =>
                                handleExtendGroup(
                                  groupStores,
                                  ownerId,
                                  365,
                                  "yearly"
                                )
                              }
                              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" />
                              <span>+1 Tahun</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === primaryStore.id}
                              onClick={() =>
                                handleToggleLockGroup(groupStores, ownerId)
                              }
                              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                                primaryStore.subscription_status === "expired"
                                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                  : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                              }`}
                            >
                              {primaryStore.subscription_status === "expired" ? (
                                <>
                                  <Unlock className="w-3.5 h-3.5" />
                                  <span>Aktifkan</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Kunci</span>
                                </>
                              )}
                            </button>

                            {isArchived ? (
                              <button
                                type="button"
                                disabled={busyId === primaryStore.id}
                                onClick={() =>
                                  handleArchiveOrRestoreGroup(groupStores, false)
                                }
                                className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#2563EB] border border-blue-200 dark:border-blue-800 hover:bg-blue-100 text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                              >
                                <ArchiveRestore className="w-3.5 h-3.5" />
                                <span>Pulihkan</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={busyId === primaryStore.id}
                                onClick={() =>
                                  setArchiveConfirmTarget({
                                    lead: primaryStore,
                                    groupStores,
                                  })
                                }
                                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1.5 transition cursor-pointer"
                                title="Arsipkan tenant dari daftar aktif"
                              >
                                <Archive className="w-3.5 h-3.5" />
                                <span>Arsipkan</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Branch Pills */}
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {groupStores.map((branch) => (
                            <Link
                              key={branch.id}
                              href={`/${branch.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 text-xs font-medium hover:border-[#2563EB] transition"
                            >
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {branch.name}
                              </span>
                              <span className="font-mono text-[11px] text-slate-500">
                                /{branch.slug}
                              </span>
                              <ExternalLink className="w-3 h-3 text-slate-400" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  }
                )
              )}
            </div>
          </div>
        )}

        {activeTab === "affiliate" && (
          <AffiliateManagementPanel
            stores={stores}
            profiles={profiles}
            onProfilesChange={setProfiles}
            commissions={commissions}
            onCommissionsChange={setCommissions}
            initialSettings={initialAffiliateSettings}
          />
        )}

        {activeTab === "promo" && (
          <form
            onSubmit={handleSavePromo}
            className="bg-white dark:bg-[#111827] rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Kontrol Banner Promo Landing Page
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Atur status aktif, judul, deskripsi, dan tombol CTA banner
                  promo inline di halaman utama (`app_settings`).
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPromoConfig((prev) => ({
                    ...prev,
                    enabled: !prev.enabled,
                  }))
                }
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  promoConfig.enabled
                    ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                    : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                Status: {promoConfig.enabled ? "AKTIF" : "NONAKTIF"}
              </button>
            </div>

            {promoSavedMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{promoSavedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Owner Tab Settings */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Tab Pengguna Baru (Pemilik Usaha)
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Judul Promo
                  </label>
                  <input
                    type="text"
                    value={promoConfig.ownerTitle}
                    onChange={(e) =>
                      setPromoConfig((prev) => ({
                        ...prev,
                        ownerTitle: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    rows={3}
                    value={promoConfig.ownerDesc}
                    onChange={(e) =>
                      setPromoConfig((prev) => ({
                        ...prev,
                        ownerDesc: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Teks Tombol CTA
                  </label>
                  <input
                    type="text"
                    value={promoConfig.ownerCta}
                    onChange={(e) =>
                      setPromoConfig((prev) => ({
                        ...prev,
                        ownerCta: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              {/* Affiliate Tab Settings */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Tab Partner Affiliate
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Judul Promo
                  </label>
                  <input
                    type="text"
                    value={promoConfig.affiliateTitle}
                    onChange={(e) =>
                      setPromoConfig((prev) => ({
                        ...prev,
                        affiliateTitle: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    rows={3}
                    value={promoConfig.affiliateDesc}
                    onChange={(e) =>
                      setPromoConfig((prev) => ({
                        ...prev,
                        affiliateDesc: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Teks Tombol CTA
                  </label>
                  <input
                    type="text"
                    value={promoConfig.affiliateCta}
                    onChange={(e) =>
                      setPromoConfig((prev) => ({
                        ...prev,
                        affiliateCta: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPromo}
                className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold inline-flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                {savingPromo ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Simpan Pengaturan Promo</span>
              </button>
            </div>
          </form>
        )}
      </main>

      {/* Archive Confirmation Modal */}
      {archiveConfirmTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => setArchiveConfirmTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4 animate-modal-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Archive className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Arsipkan Tenant?
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Tenant{" "}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {archiveConfirmTarget.lead.name}
                  </strong>{" "}
                  akan disembunyikan dari daftar aktif, log pendaftaran aktif, dan
                  metrik MRR. Data tetap aman dan bisa dipulihkan kapan saja
                  melalui filter status <strong>Arsip</strong>.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setArchiveConfirmTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busyId === archiveConfirmTarget.lead.id}
                onClick={() =>
                  handleArchiveOrRestoreGroup(
                    archiveConfirmTarget.groupStores,
                    true
                  )
                }
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                {busyId === archiveConfirmTarget.lead.id && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                <span>Ya, Arsipkan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ScrollToTopButton />
    </div>
  );
}
