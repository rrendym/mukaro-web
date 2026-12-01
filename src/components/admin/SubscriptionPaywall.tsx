import React from "react";
import Link from "next/link";
import { Lock, MessageCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Store } from "@/types/database";

interface SubscriptionPaywallProps {
  store: Store;
  formattedExpiredAt: string;
}

export function SubscriptionPaywall({
  store,
  formattedExpiredAt,
}: SubscriptionPaywallProps) {
  const adminWa =
    process.env.NEXT_PUBLIC_MUKARO_ADMIN_WA || "6281234567890";
  const waText = encodeURIComponent(
    `Halo Admin Mukaro, saya ingin memperpanjang langganan outlet "${store.name}" (${store.slug}) paket Rp 99.000/bulan.`
  );
  const waUrl = `https://wa.me/${adminWa}?text=${waText}`;

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#E0F2FE_0%,#F0F9FF_38%,#FFFFFF_100%)] dark:bg-none dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4">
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

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-rose-700 dark:text-rose-400" />
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-[11px] font-extrabold uppercase tracking-wide">
                  Langganan Berakhir
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
                  Masa Aktif Langganan Habis
                </h1>
                <p className="text-xs text-neutral-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Akses Dashboard Owner, Kasir POS, dan Menu QR untuk outlet{" "}
                  <strong className="text-slate-900 dark:text-slate-100">{store.name}</strong>{" "}
                  sementara dikunci.
                </p>
              </div>
            </div>

            {/* Billing Details Box */}
            <div className="rounded-2xl bg-[#F8FAFC] dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 dark:text-slate-400 font-semibold">
                  Jatuh Tempo Terakhir
                </span>
                <span className="font-extrabold text-rose-700 dark:text-rose-400 font-mono tabular-nums">
                  {formattedExpiredAt}
                </span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    Paket Starter Rp 49.000 / Pro Rp 99.000
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-slate-400">
                    Tersedia opsi hemat 6 bulan &amp; tahunan
                  </p>
                </div>
                <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums shrink-0">
                  Rp 99.000
                  <span className="text-xs font-semibold text-neutral-500 dark:text-slate-400">
                    /bln
                  </span>
                </p>
              </div>
              <ul className="space-y-1.5 pt-1 text-[11px] text-neutral-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Semua data menu, resep, dan riwayat order tetap aman</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>Aktivasi instan oleh tim Mukaro setelah konfirmasi</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-xl bg-[#2563EB] text-white text-sm font-extrabold flex items-center justify-center gap-2 hover:bg-[#1D4ED8] transition"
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
