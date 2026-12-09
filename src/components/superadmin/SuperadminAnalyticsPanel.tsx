"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  ExternalLink,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { PlanTier, Store } from "@/types/database";
import { formatRupiah } from "@/lib/format";
import {
  resolveIsDemoOrInternalTenant,
  TenantClassificationOverride,
} from "@/lib/subscription";
import { AffiliateBillingCycle } from "@/lib/affiliate";

export interface SuperadminGroupSummary {
  groupKey: string;
  ownerId: string | null;
  ownerEmail: string;
  primaryStore: Store;
  stores: Store[];
  daysRemaining: number;
  isExpired: boolean;
  isDemoTenant: boolean;
  isInternalAccount: boolean;
  isArchived?: boolean;
}

interface SuperadminAnalyticsPanelProps {
  stores: Store[];
  ownerGroups: SuperadminGroupSummary[];
  ownerEmails: Record<string, string>;
  tenantOverrides: Record<string, TenantClassificationOverride>;
  archivedTenants: Record<string, string>;
  adminEmail: string;
  nowMs: number;
  refreshing: boolean;
  lastSyncedAt: string;
  onRefresh: () => void;
}

const PLAN_MRR_BY_CYCLE: Record<
  PlanTier,
  Record<AffiliateBillingCycle, number>
> = {
  starter: { monthly: 49000, semiannual: 41500, yearly: 34000 },
  pro: { monthly: 99000, semiannual: 84000, yearly: 69000 },
  enterprise: { monthly: 199000, semiannual: 169000, yearly: 139000 },
};

function inferCycle(daysRemaining: number): AffiliateBillingCycle {
  if (daysRemaining > 185) return "yearly";
  if (daysRemaining > 95) return "semiannual";
  return "monthly";
}

function getJakartaDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatShortDateLabel(dateKey: string): string {
  const [, month, day] = dateKey.split("-");
  return `${day}/${month}`;
}

function formatRelativeTime(createdAt: string, nowMs: number): string {
  const diffSec = Math.max(
    0,
    Math.floor((nowMs - new Date(createdAt).getTime()) / 1000)
  );
  if (diffSec < 60) return "Baru saja";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}j lalu`;
  return `${Math.floor(diffSec / 86400)}h lalu`;
}

export function SuperadminAnalyticsPanel({
  stores,
  ownerGroups,
  ownerEmails,
  tenantOverrides,
  archivedTenants,
  adminEmail,
  nowMs,
  refreshing,
  lastSyncedAt,
  onRefresh,
}: SuperadminAnalyticsPanelProps) {
  const [chartMode, setChartMode] = useState<"registrations" | "revenue">(
    "registrations"
  );
  const [logFilter, setLogFilter] = useState<"all" | "real_only">("all");

  const normalizedAdminEmail = adminEmail.trim().toLowerCase();

  // 14-day daily trend for registrations & real paid revenue
  const dailySeries = useMemo(() => {
    const days: {
      dateKey: string;
      label: string;
      realReg: number;
      demoReg: number;
      realRevenue: number;
    }[] = [];

    const byKey = new Map<
      string,
      { realReg: number; demoReg: number; realRevenue: number }
    >();

    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(nowMs - i * 86400 * 1000);
      const key = getJakartaDateKey(d);
      const entry = { realReg: 0, demoReg: 0, realRevenue: 0 };
      byKey.set(key, entry);
      days.push({
        dateKey: key,
        label: formatShortDateLabel(key),
        ...entry,
      });
    }

    for (const st of stores) {
      if (!st.created_at || archivedTenants[st.id]) continue;
      const key = getJakartaDateKey(new Date(st.created_at));
      const bucket = byKey.get(key);
      if (!bucket) continue;

      const email = st.owner_id ? ownerEmails[st.owner_id] || "" : "";
      const { isDemo, isInternal } = resolveIsDemoOrInternalTenant(st, {
        ownerEmail: email,
        adminEmail: normalizedAdminEmail,
        overrides: tenantOverrides,
      });

      if (isDemo || isInternal) {
        bucket.demoReg += 1;
      } else {
        bucket.realReg += 1;
      }
    }

    for (const g of ownerGroups) {
      if (g.isArchived || g.isDemoTenant || g.isInternalAccount || g.isExpired) continue;
      if (g.primaryStore.subscription_status !== "active") continue;
      const createdKey = getJakartaDateKey(
        new Date(g.primaryStore.created_at)
      );
      const bucket = byKey.get(createdKey);
      if (!bucket) continue;
      const plan = (g.primaryStore.plan_tier || "pro") as PlanTier;
      const cycle = inferCycle(g.daysRemaining);
      bucket.realRevenue += PLAN_MRR_BY_CYCLE[plan]?.[cycle] ?? 99000;
    }

    return days.map((d) => {
      const val = byKey.get(d.dateKey)!;
      return {
        dateKey: d.dateKey,
        label: d.label,
        realReg: val.realReg,
        demoReg: val.demoReg,
        realRevenue: val.realRevenue,
      };
    });
  }, [stores, ownerGroups, ownerEmails, tenantOverrides, archivedTenants, normalizedAdminEmail, nowMs]);

  const trendSummary = useMemo(() => {
    let realReg14 = 0;
    let demoReg14 = 0;
    let totalRealRev = 0;

    for (const d of dailySeries) {
      realReg14 += d.realReg;
      demoReg14 += d.demoReg;
    }

    const planBreakdown: Record<PlanTier, { count: number; mrr: number }> = {
      starter: { count: 0, mrr: 0 },
      pro: { count: 0, mrr: 0 },
      enterprise: { count: 0, mrr: 0 },
    };

    const statusCounts = {
      realPaid: 0,
      realTrial: 0,
      expired: 0,
      demoOrInternal: 0,
    };

    for (const g of ownerGroups) {
      if (g.isArchived) continue;
      if (g.isDemoTenant || g.isInternalAccount) {
        statusCounts.demoOrInternal += 1;
        continue;
      }
      if (g.isExpired) {
        statusCounts.expired += 1;
        continue;
      }
      if (g.primaryStore.subscription_status === "active") {
        statusCounts.realPaid += 1;
        const plan = (g.primaryStore.plan_tier || "pro") as PlanTier;
        const cycle = inferCycle(g.daysRemaining);
        const monthlyVal = PLAN_MRR_BY_CYCLE[plan]?.[cycle] ?? 99000;
        planBreakdown[plan].count += 1;
        planBreakdown[plan].mrr += monthlyVal;
        totalRealRev += monthlyVal;
      } else {
        statusCounts.realTrial += 1;
      }
    }

    return {
      realReg14,
      demoReg14,
      totalRealRev,
      planBreakdown,
      statusCounts,
    };
  }, [dailySeries, ownerGroups]);

  const maxChartVal = useMemo(() => {
    if (chartMode === "registrations") {
      return Math.max(
        1,
        ...dailySeries.map((d) => d.realReg + d.demoReg)
      );
    }
    return Math.max(100000, ...dailySeries.map((d) => d.realRevenue));
  }, [dailySeries, chartMode]);

  const registrationLogs = useMemo(() => {
    const sorted = [...stores]
      .filter((st) => !archivedTenants[st.id])
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

    return sorted
      .map((st) => {
        const email = st.owner_id ? ownerEmails[st.owner_id] || "" : "";
        const { isDemo, isInternal } = resolveIsDemoOrInternalTenant(st, {
          ownerEmail: email,
          adminEmail: normalizedAdminEmail,
          overrides: tenantOverrides,
        });
        const expMs = new Date(st.expired_at).getTime();
        const isExpired =
          st.subscription_status === "expired" || expMs < nowMs;
        return {
          store: st,
          email,
          isDemo,
          isInternal,
          isExpired,
        };
      })
      .filter((item) =>
        logFilter === "real_only" ? !item.isDemo && !item.isInternal : true
      )
      .slice(0, 20);
  }, [stores, ownerEmails, tenantOverrides, archivedTenants, normalizedAdminEmail, nowMs, logFilter]);

  const svgWidth = 560;
  const svgHeight = 164;
  const padX = 12;
  const padTop = 12;
  const padBottom = 24;
  const plotHeight = svgHeight - padTop - padBottom;
  const barSlotWidth = (svgWidth - padX * 2) / dailySeries.length;
  const barWidth = Math.max(12, Math.min(24, barSlotWidth * 0.58));

  return (
    <div className="space-y-4">
      {/* Row 1: Trend Chart + Real Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart Card */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#2563EB]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Tren 14 Hari Terakhir
                </h2>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {chartMode === "registrations"
                  ? `${trendSummary.realReg14} akun real & ${trendSummary.demoReg14} demo terdaftar 14 hari terakhir`
                  : `Total pendapatan aktif akun real: ${formatRupiah(trendSummary.totalRealRev)} / bln`}
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 w-fit">
              <button
                type="button"
                onClick={() => setChartMode("registrations")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  chartMode === "registrations"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Pendaftaran
              </button>
              <button
                type="button"
                onClick={() => setChartMode("revenue")}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  chartMode === "revenue"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Pendapatan Real
              </button>
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[420px] h-44"
              role="img"
              aria-label="Grafik tren pendaftaran dan pendapatan akun real"
            >
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padTop + plotHeight * (1 - ratio);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={svgWidth - padX}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity={0.08}
                    strokeDasharray="3 3"
                  />
                );
              })}

              {dailySeries.map((d, idx) => {
                const x =
                  padX + idx * barSlotWidth + (barSlotWidth - barWidth) / 2;
                const baseLineY = padTop + plotHeight;

                if (chartMode === "registrations") {
                  const total = d.realReg + d.demoReg;
                  const totalH =
                    total > 0 ? Math.max(4, (total / maxChartVal) * plotHeight) : 0;
                  const realH =
                    total > 0 ? (d.realReg / total) * totalH : 0;
                  const demoH = totalH - realH;

                  return (
                    <g key={d.dateKey}>
                      <title>
                        {`${d.label}: ${d.realReg} Real, ${d.demoReg} Demo`}
                      </title>
                      {demoH > 0 && (
                        <rect
                          x={x}
                          y={baseLineY - totalH}
                          width={barWidth}
                          height={demoH}
                          rx={4}
                          className="fill-amber-400/80 dark:fill-amber-500/70"
                        />
                      )}
                      {realH > 0 && (
                        <rect
                          x={x}
                          y={baseLineY - realH}
                          width={barWidth}
                          height={realH}
                          rx={4}
                          className="fill-[#2563EB]"
                        />
                      )}
                      {total === 0 && (
                        <rect
                          x={x}
                          y={baseLineY - 2}
                          width={barWidth}
                          height={2}
                          rx={1}
                          className="fill-slate-200 dark:fill-slate-800"
                        />
                      )}
                      {(idx % 2 === 0 || idx === dailySeries.length - 1) && (
                        <text
                          x={x + barWidth / 2}
                          y={svgHeight - 6}
                          textAnchor="middle"
                          className="fill-slate-400 text-[9px] font-mono"
                        >
                          {d.label}
                        </text>
                      )}
                    </g>
                  );
                }

                const revH =
                  d.realRevenue > 0
                    ? Math.max(4, (d.realRevenue / maxChartVal) * plotHeight)
                    : 0;

                return (
                  <g key={d.dateKey}>
                    <title>
                      {`${d.label}: ${formatRupiah(d.realRevenue)}`}
                    </title>
                    {revH > 0 ? (
                      <rect
                        x={x}
                        y={baseLineY - revH}
                        width={barWidth}
                        height={revH}
                        rx={4}
                        className="fill-emerald-500"
                      />
                    ) : (
                      <rect
                        x={x}
                        y={baseLineY - 2}
                        width={barWidth}
                        height={2}
                        rx={1}
                        className="fill-slate-200 dark:fill-slate-800"
                      />
                    )}
                    {(idx % 2 === 0 || idx === dailySeries.length - 1) && (
                      <text
                        x={x + barWidth / 2}
                        y={svgHeight - 6}
                        textAnchor="middle"
                        className="fill-slate-400 text-[9px] font-mono"
                      >
                        {d.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-4">
              {chartMode === "registrations" ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" />
                    Akun Real
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-400/80" />
                    Demo / Internal
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                  Pendapatan Akun Real Aktif (Demo &amp; Trial = Rp 0)
                </span>
              )}
            </div>
            <span className="font-mono">Zona WIB (14 hari)</span>
          </div>
        </div>

        {/* Real Revenue Breakdown by Plan & Status */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Rekapan Pendapatan Akun Real
                </h2>
              </div>
              <span className="text-xs font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                {formatRupiah(trendSummary.totalRealRev)}
              </span>
            </div>

            <div className="space-y-2.5">
              {(
                [
                  { key: "starter", label: "Starter", bar: "bg-sky-500" },
                  { key: "pro", label: "Pro", bar: "bg-[#2563EB]" },
                  { key: "enterprise", label: "Enterprise", bar: "bg-emerald-500" },
                ] as const
              ).map((tier) => {
                const row = trendSummary.planBreakdown[tier.key];
                const pct =
                  trendSummary.totalRealRev > 0
                    ? Math.round((row.mrr / trendSummary.totalRealRev) * 100)
                    : 0;
                return (
                  <div key={tier.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {tier.label}{" "}
                        <span className="text-slate-400 font-normal">
                          ({row.count} akun real)
                        </span>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatRupiah(row.mrr)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${tier.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Composition */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
              <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                Real Berbayar
              </p>
              <p className="text-base font-extrabold font-mono text-emerald-800 dark:text-emerald-200">
                {trendSummary.statusCounts.realPaid}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/50">
              <p className="text-[10px] font-semibold text-[#2563EB]">
                Real Trial
              </p>
              <p className="text-base font-extrabold font-mono text-slate-900 dark:text-slate-100">
                {trendSummary.statusCounts.realTrial}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/50">
              <p className="text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                Expired
              </p>
              <p className="text-base font-extrabold font-mono text-rose-800 dark:text-rose-200">
                {trendSummary.statusCounts.expired}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
              <p className="text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                Demo / Internal
              </p>
              <p className="text-base font-extrabold font-mono text-amber-900 dark:text-amber-200">
                {trendSummary.statusCounts.demoOrInternal}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Real-Time Account Registration Log */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Log Riwayat Pendaftaran Akun (Real-Time)
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Terakhir diperbarui: <span className="font-mono">{lastSyncedAt}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setLogFilter("all")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  logFilter === "all"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setLogFilter("real_only")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  logFilter === "real_only"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                Hanya Akun Real
              </button>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] hover:border-[#2563EB] text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {registrationLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
            Belum ada pendaftaran akun pada filter ini.
          </p>
        ) : (
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 pr-1">
            {registrationLogs.map(
              ({ store, email, isDemo, isInternal, isExpired }) => {
                const statusLabel = isExpired
                  ? "Expired"
                  : store.subscription_status === "trial"
                    ? "Trial"
                    : "Active";
                const statusCls = isExpired
                  ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
                  : store.subscription_status === "trial"
                    ? "bg-blue-50 dark:bg-blue-950/60 text-[#2563EB]"
                    : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300";

                const createdFormatted = new Date(
                  store.created_at
                ).toLocaleString("id-ID", {
                  timeZone: "Asia/Jakarta",
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });

                return (
                  <div
                    key={store.id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                        {store.name}
                      </span>
                      <Link
                        href={`/${store.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 hover:text-[#2563EB]"
                      >
                        /{store.slug}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                      {isDemo || isInternal ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-[10px] font-bold uppercase">
                          {isInternal ? "Internal" : "Demo"}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase">
                          Real
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold uppercase text-slate-600 dark:text-slate-300">
                        {(store.plan_tier || "pro").toUpperCase()}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusCls}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                      {(email || store.wa_number) && (
                        <span className="font-mono truncate max-w-[180px]">
                          {email || store.wa_number}
                        </span>
                      )}
                      <span className="font-mono whitespace-nowrap">
                        {createdFormatted} WIB (
                        {formatRelativeTime(store.created_at, nowMs)})
                      </span>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        )}
      </div>
    </div>
  );
}
