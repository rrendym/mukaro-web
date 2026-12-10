"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, MessageCircle, Sparkles, X } from "lucide-react";
import { PlanTier, Store } from "@/types/database";
import { formatRupiah } from "@/lib/format";

interface UpgradePlanModalProps {
  store: Store;
  currentPlanTier: PlanTier;
  isTrial: boolean;
  daysRemaining: number;
  onClose: () => void;
}

type BillingCycle = "monthly" | "semiannual" | "yearly";

const BILLING_CYCLES: {
  id: BillingCycle;
  label: string;
  months: number;
  badge?: string;
  discountPercent: number;
}[] = [
  { id: "monthly", label: "Bulanan", months: 1, discountPercent: 0 },
  {
    id: "semiannual",
    label: "6 Bulan",
    months: 6,
    badge: "Hemat 15%",
    discountPercent: 15,
  },
  {
    id: "yearly",
    label: "Tahunan",
    months: 12,
    badge: "Hemat 30%",
    discountPercent: 30,
  },
];

const PLANS: {
  id: PlanTier;
  name: string;
  desc: string;
  monthlyAmounts: Record<BillingCycle, number>;
  originalAmounts: Record<BillingCycle, number>;
  monthlyLabel: Record<BillingCycle, string>;
  baseMonthly: number;
  highlighted?: boolean;
  extraNote?: string;
  features: string[];
}[] = [
  {
    id: "starter",
    name: "Starter / Basic",
    desc: "Pintu masuk ringan untuk katalog digital, order Dine-in/Take Away, dan operasional inti.",
    monthlyAmounts: {
      monthly: 49000,
      semiannual: 249000,
      yearly: 408000,
    },
    originalAmounts: {
      monthly: 79000,
      semiannual: 49000 * 6,
      yearly: 49000 * 12,
    },
    monthlyLabel: {
      monthly: "Rp 49.000",
      semiannual: "Rp 41.500",
      yearly: "Rp 34.000",
    },
    baseMonthly: 49000,
    features: [
      "1 Outlet aktif & pengelolaan toko inti",
      "Katalog & menu digital responsif",
      "Alur order simpel (Dine-in & Take Away)",
      "Kasir POS & cetak struk thermal 58mm",
      "QRIS Statis & tunai (0% komisi transaksi)",
    ],
  },
  {
    id: "pro",
    name: "Pro / Growth",
    desc: "Pilihan utama paling pas untuk pencatatan penjualan harian, stok, dan rekapan bulanan UMKM.",
    monthlyAmounts: {
      monthly: 59000,
      semiannual: 300000,
      yearly: 492000,
    },
    originalAmounts: {
      monthly: 99000,
      semiannual: 59000 * 6,
      yearly: 59000 * 12,
    },
    monthlyLabel: {
      monthly: "Rp 59.000",
      semiannual: "Rp 50.000",
      yearly: "Rp 41.000",
    },
    baseMonthly: 59000,
    highlighted: true,
    features: [
      "Semua fitur Starter + Meja QR Unlimited",
      "Poster promo carousel di menu customer",
      "Floating promo modal & voucher diskon",
      "Akses tim & login Karyawan (Multi-Role)",
      "Stok resep, opname & QRIS otomatis Midtrans",
      "Rekap penjualan & Export Excel (3 Tab) / PDF",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    desc: "Solusi multi-cabang & pengelola food court dengan seluruh fitur Pro.",
    monthlyAmounts: {
      monthly: 199000,
      semiannual: 1014000,
      yearly: 1668000,
    },
    originalAmounts: {
      monthly: 299000,
      semiannual: 199000 * 6,
      yearly: 199000 * 12,
    },
    monthlyLabel: {
      monthly: "Rp 199.000",
      semiannual: "Rp 169.000",
      yearly: "Rp 139.000",
    },
    baseMonthly: 199000,
    extraNote: "Cabang tambahan di atas 3 outlet hanya +Rp 75.000 / outlet / bulan.",
    features: [
      "Semua fitur Pro untuk hingga 3 Outlet / Tenant aktif",
      "Laporan konsolidasi lintas cabang",
      "Akses multi-role Owner & banyak Karyawan",
      "Export rekap Google Sheets (3 Tab) / PDF",
      "Pendampingan onboarding prioritas",
    ],
  },
];

export function UpgradePlanModal({
  store,
  currentPlanTier,
  isTrial,
  daysRemaining,
  onClose,
}: UpgradePlanModalProps) {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  const activeCycle =
    BILLING_CYCLES.find((c) => c.id === billingCycle) || BILLING_CYCLES[0];

  const adminWa =
    process.env.NEXT_PUBLIC_MUKARO_ADMIN_WA || "6282118699431";

  const buildUpgradeWaUrl = (plan: (typeof PLANS)[number]) => {
    const baseTotal = plan.baseMonthly * activeCycle.months;
    const discountAmount = Math.round(
      baseTotal * (activeCycle.discountPercent / 100)
    );
    const totalBill = baseTotal - discountAmount;

    const msg = encodeURIComponent(
      `Halo Admin Mukaro, saya ingin upgrade / aktivasi paket untuk outlet "${store.name}" (/${store.slug}):\n• Paket: ${plan.name}\n• Durasi: ${activeCycle.label}${activeCycle.discountPercent > 0 ? ` (Hemat ${activeCycle.discountPercent}%)` : ""}\n• Total Tagihan: ${formatRupiah(totalBill)}`
    );
    return `https://wa.me/${adminWa}?text=${msg}`;
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Upgrade Paket Mukaro"
    >
      <div
        className="w-full max-w-5xl max-h-[90dvh] flex flex-col overflow-hidden bg-white dark:bg-[#111827] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Upgrade Paket Langganan
              </h2>
              {isTrial && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-[10px] font-extrabold uppercase tracking-wider">
                  Sisa Trial {daysRemaining} Hari
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              Outlet <strong className="text-slate-900 dark:text-slate-100">{store.name}</strong> (/{store.slug}) • 0% komisi transaksi per pesanan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal upgrade"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5 bg-[#F8FAFC]/70 dark:bg-[#090D16]/60">
          {/* Billing Cycle Toggle */}
          <div className="flex flex-col items-center gap-2">
            <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 gap-1 shadow-xs">
              {BILLING_CYCLES.map((cycle) => {
                const active = billingCycle === cycle.id;
                return (
                  <button
                    key={cycle.id}
                    type="button"
                    onClick={() => setBillingCycle(cycle.id)}
                    className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? "bg-[#2563EB] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span>{cycle.label}</span>
                    {cycle.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                        }`}
                      >
                        {cycle.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              {billingCycle === "monthly"
                ? "Tagihan bulanan fleksibel • Tanpa double diskon"
                : `Bayar per ${activeCycle.label.toLowerCase()} • Hemat ${activeCycle.discountPercent}% dibanding bulanan`}
            </p>
          </div>

          {/* 3 Plan Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch pt-1">
            {PLANS.map((plan) => {
              const isCurrent = currentPlanTier === plan.id;
              const isHighlighted = Boolean(plan.highlighted);

              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl p-5 flex flex-col justify-between gap-5 transition ${
                    isHighlighted
                      ? "border-2 border-[#3B82F6] bg-gradient-to-b from-[#1E3A8A] to-[#0F172A] text-white shadow-lg ring-2 ring-blue-500/20"
                      : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 shadow-xs"
                  }`}
                >
                  {isHighlighted && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#2563EB] border border-blue-400 text-white text-[10px] font-extrabold tracking-wider uppercase whitespace-nowrap inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      PALING WORTH IT
                    </span>
                  )}

                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold">{plan.name}</h3>
                        <p
                          className={`text-xs mt-1 leading-relaxed ${
                            isHighlighted
                              ? "text-blue-200"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {plan.desc}
                        </p>
                      </div>
                      {isCurrent && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                            isHighlighted
                              ? "bg-white/20 text-white"
                              : "bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                          }`}
                        >
                          {isTrial ? "Trial Saat Ini" : "Paket Aktif"}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                        <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums tracking-tight whitespace-nowrap">
                          {plan.monthlyLabel[billingCycle]}
                        </span>
                        <span
                          className={`text-xs whitespace-nowrap shrink-0 ${
                            isHighlighted
                              ? "text-blue-200"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          /bln
                        </span>
                      </div>
                      <div className="flex flex-col gap-1 text-xs">
                        <span
                          className={`font-medium min-h-[16px] ${
                            isHighlighted
                              ? "text-blue-100"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {billingCycle !== "monthly"
                            ? `Total paket ${formatRupiah(plan.monthlyAmounts[billingCycle])}${billingCycle === "semiannual" ? "/6bln" : "/tahun"}`
                            : "Paket bulanan fleksibel"}
                        </span>
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <span
                            className={`font-mono tabular-nums line-through ${
                              isHighlighted
                                ? "text-blue-200/75"
                                : "text-slate-400"
                            }`}
                          >
                            {formatRupiah(plan.originalAmounts[billingCycle])}
                            {billingCycle === "monthly"
                              ? "/bln"
                              : billingCycle === "semiannual"
                                ? "/6bln"
                                : "/tahun"}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isHighlighted
                                ? "bg-emerald-400/20 border border-emerald-300/40 text-emerald-200"
                                : "bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            {billingCycle === "yearly"
                              ? "Hemat 30%"
                              : billingCycle === "semiannual"
                                ? "Hemat 15%"
                                : `Hemat ${Math.round(
                                    ((plan.originalAmounts[billingCycle] -
                                      plan.monthlyAmounts[billingCycle]) /
                                      plan.originalAmounts[billingCycle]) *
                                      100
                                  )}%`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {plan.extraNote && (
                      <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/80 px-3 py-2 text-[11px] leading-relaxed text-blue-900 dark:text-blue-200">
                        {plan.extraNote}
                      </div>
                    )}

                    <ul className="space-y-2 pt-1 text-xs">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isHighlighted
                                ? "text-blue-300"
                                : "text-[#2563EB] dark:text-blue-400"
                            }`}
                          />
                          <span
                            className={
                              isHighlighted
                                ? "text-slate-100"
                                : "text-slate-700 dark:text-slate-300"
                            }
                          >
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={buildUpgradeWaUrl(plan)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition ${
                      isHighlighted
                        ? "bg-white hover:bg-blue-50 text-[#1E3A8A] shadow-md"
                        : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Pilih {plan.name.split(" ")[0]}</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
