"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Lock, MessageCircle, ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import { Store } from "@/types/database";
import { formatRupiah } from "@/lib/format";

interface SubscriptionPaywallProps {
  store: Store;
  formattedExpiredAt: string;
}

type PaywallPlan = "starter" | "pro" | "enterprise";
type PaywallDuration = "1m" | "6m" | "12m";

const PLAN_OPTIONS: {
  id: PaywallPlan;
  name: string;
  monthlyPrice: number;
  tagline: string;
  badge?: string;
}[] = [
  {
    id: "starter",
    name: "Starter / Basic",
    monthlyPrice: 49000,
    tagline: "Menu digital, order Dine-in/Take Away & POS inti",
  },
  {
    id: "pro",
    name: "Pro / Growth",
    monthlyPrice: 59000,
    tagline: "Pencatatan penjualan harian, stok, rekapan bulanan & tim Karyawan",
    badge: "Paling Worth It",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPrice: 199000,
    tagline: "Semua fitur Pro untuk hingga 3 outlet / tenant aktif",
  },
];

const DURATION_OPTIONS: {
  id: PaywallDuration;
  label: string;
  months: number;
  discountPercent: number;
}[] = [
  { id: "1m", label: "1 Bulan", months: 1, discountPercent: 0 },
  { id: "6m", label: "6 Bulan", months: 6, discountPercent: 15 },
  { id: "12m", label: "1 Tahun", months: 12, discountPercent: 20 },
];

export function SubscriptionPaywall({
  store,
  formattedExpiredAt,
}: SubscriptionPaywallProps) {
  const [selectedPlan, setSelectedPlan] = useState<PaywallPlan>(
    store.plan_tier === "starter"
      ? "starter"
      : store.plan_tier === "enterprise"
        ? "enterprise"
        : "pro"
  );
  const [selectedDuration, setSelectedDuration] =
    useState<PaywallDuration>("1m");

  const planObj =
    PLAN_OPTIONS.find((p) => p.id === selectedPlan) || PLAN_OPTIONS[1];
  const durationObj =
    DURATION_OPTIONS.find((d) => d.id === selectedDuration) ||
    DURATION_OPTIONS[0];

  const pricingSummary = useMemo(() => {
    const baseTotal = planObj.monthlyPrice * durationObj.months;
    const discountAmount = Math.round(
      baseTotal * (durationObj.discountPercent / 100)
    );
    const finalTotal = baseTotal - discountAmount;
    const perMonth = Math.round(finalTotal / durationObj.months);
    return { baseTotal, discountAmount, finalTotal, perMonth };
  }, [planObj.monthlyPrice, durationObj.months, durationObj.discountPercent]);

  const adminWa =
    process.env.NEXT_PUBLIC_MUKARO_ADMIN_WA || "6282118699431";
  const waText = encodeURIComponent(
    `Halo Admin Mukaro, saya ingin memperpanjang langganan outlet "${store.name}" (/${store.slug}):\n• Paket: ${planObj.name}\n• Durasi: ${durationObj.label}${durationObj.discountPercent > 0 ? ` (Hemat ${durationObj.discountPercent}%)` : ""}\n• Total Tagihan: ${formatRupiah(pricingSummary.finalTotal)}`
  );
  const waUrl = `https://wa.me/${adminWa}?text=${waText}`;

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#E0F2FE_0%,#F0F9FF_38%,#FFFFFF_100%)] dark:bg-none dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl space-y-4">
        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-[#111827] overflow-hidden shadow-sm">
          {/* Top Bar */}
          <div className="h-9 bg-[#2563EB] px-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white/40" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/40" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/40" />
            </div>
            <span className="text-[11px] font-extrabold tracking-tight text-white">
              mukaro.id/billing
            </span>
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-rose-700 dark:text-rose-400" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[10px] font-extrabold uppercase tracking-wide">
                  Langganan Berakhir ({formattedExpiredAt})
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
                  Pilih Paket Perpanjangan
                </h1>
                <p className="text-xs text-neutral-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Layanan outlet{" "}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {store.name}
                  </strong>{" "}
                  terkunci sementara. Semua data menu &amp; order tetap aman.
                </p>
              </div>
            </div>

            {/* Interactive Plan Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-900 dark:text-slate-100">
                1. Pilih Paket
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PLAN_OPTIONS.map((plan) => {
                  const active = selectedPlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlan(plan.id)}
                      className={`relative p-3.5 rounded-2xl border text-left transition ${
                        active
                          ? "border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/40 ring-2 ring-[#2563EB]/20"
                          : "border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#090D16] hover:border-[#2563EB]/50"
                      }`}
                    >
                      {plan.badge && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[9px] font-extrabold uppercase tracking-wider mb-1.5">
                          <Sparkles className="w-2.5 h-2.5" />
                          {plan.badge}
                        </span>
                      )}
                      <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                        {plan.name}
                      </p>
                      <p className="text-base font-extrabold text-[#2563EB] dark:text-blue-400 font-mono tabular-nums mt-0.5">
                        {formatRupiah(plan.monthlyPrice)}
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          /bln
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        {plan.tagline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Duration Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-900 dark:text-slate-100">
                2. Pilih Durasi Hemat
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DURATION_OPTIONS.map((dur) => {
                  const active = selectedDuration === dur.id;
                  return (
                    <button
                      key={dur.id}
                      type="button"
                      onClick={() => setSelectedDuration(dur.id)}
                      className={`py-2.5 px-2 rounded-xl border text-center transition ${
                        active
                          ? "border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
                          : "border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#090D16] text-slate-700 dark:text-slate-200 hover:border-[#2563EB]/50"
                      }`}
                    >
                      <p className="text-xs font-extrabold">{dur.label}</p>
                      <p
                        className={`text-[10px] font-bold mt-0.5 ${
                          active
                            ? "text-blue-100"
                            : dur.discountPercent > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-slate-400"
                        }`}
                      >
                        {dur.discountPercent > 0
                          ? `Hemat ${dur.discountPercent}%`
                          : "Harga Normal"}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Billing Summary Box */}
            <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 dark:text-slate-400">
                  {planObj.name} ({durationObj.label})
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                  {formatRupiah(pricingSummary.baseTotal)}
                </span>
              </div>
              {pricingSummary.discountAmount > 0 && (
                <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>Diskon Durasi ({durationObj.discountPercent}%)</span>
                  <span className="font-mono tabular-nums">
                    -{formatRupiah(pricingSummary.discountAmount)}
                  </span>
                </div>
              )}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-2.5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    Total Tagihan
                  </p>
                  <p className="text-[10px] text-neutral-500 dark:text-slate-400">
                    Setara {formatRupiah(pricingSummary.perMonth)}/bln • Tanpa double diskon
                  </p>
                </div>
                <p className="text-xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                  {formatRupiah(pricingSummary.finalTotal)}
                </p>
              </div>
              <ul className="space-y-1 pt-1 text-[11px] text-neutral-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>0% komisi transaksi • Aktivasi instan setelah konfirmasi</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-xl bg-[#2563EB] text-white text-sm font-extrabold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] transition shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Perpanjang via WhatsApp Admin Mukaro</span>
              </a>
              <Link
                href="/"
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-neutral-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-[#2563EB] flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Beranda</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
