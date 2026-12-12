"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Target,
  TrendingUp,
  Megaphone,
  Send,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Calculator,
  ListChecks,
  MessageSquare,
  Zap,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type {
  AdvisorMetrics,
  AdvisorMode,
  AdvisorStructuredResult,
} from "@/app/api/admin/ai-advisor/route";

interface MukaroAiAdvisorPanelProps {
  outletName: string;
  currentRevenue: number;
  defaultTargetRevenue: number | null;
  defaultDaysRemaining: number;
  metrics: AdvisorMetrics;
}

export function MukaroAiAdvisorPanel({
  outletName,
  currentRevenue,
  defaultTargetRevenue,
  defaultDaysRemaining,
  metrics,
}: MukaroAiAdvisorPanelProps) {
  const [targetInput, setTargetInput] = useState<string>(
    defaultTargetRevenue && defaultTargetRevenue > 0
      ? String(defaultTargetRevenue)
      : ""
  );
  const [daysInput, setDaysInput] = useState<string>(
    String(Math.max(1, defaultDaysRemaining))
  );
  const [question, setQuestion] = useState("");
  const [activeMode, setActiveMode] = useState<AdvisorMode | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorStructuredResult | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const isPreLaunch =
    currentRevenue === 0 || (metrics.totalTransactions ?? 0) === 0;

  const parsedTarget =
    targetInput.trim() !== "" && !Number.isNaN(Number(targetInput))
      ? Math.max(0, Number(targetInput))
      : null;

  const parsedDays =
    daysInput.trim() !== "" && !Number.isNaN(Number(daysInput))
      ? Math.max(0, Math.round(Number(daysInput)))
      : null;

  const runAdvisor = async (mode: AdvisorMode) => {
    if (mode === "chat" && !question.trim()) {
      setError("Tuliskan pertanyaan Anda terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError(null);
    setActiveMode(mode);
    setCopiedAll(false);
    setCopiedPromo(false);

    try {
      const res = await fetch("/api/admin/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outletName,
          mode,
          targetRevenue: parsedTarget,
          currentRevenue,
          daysRemaining: parsedDays,
          metrics,
          question: question.trim(),
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        result?: AdvisorStructuredResult;
        error?: string;
      } | null;

      if (!res.ok) {
        throw new Error(
          data?.error || "Gagal menghubungi Mukaro AI Advisor."
        );
      }

      if (!data?.result) {
        throw new Error("Respons AI tidak lengkap. Silakan coba lagi.");
      }

      setResult(data.result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memproses analisis AI."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAll = async () => {
    if (!result) return;
    const sections: string[] = [
      `MUKARO AI ADVISOR — ${outletName}`,
      result.headline ? `FOKUS UTAMA:\n${result.headline}` : "",
      result.diagnosis
        ? `DIAGNOSIS & PELUANG TERBESAR:\n${result.diagnosis}`
        : "",
      result.actionPlan.length > 0
        ? `LANGKAH EKSEKUSI HARI INI:\n${result.actionPlan
            .map((step, i) => `${i + 1}. ${step}`)
            .join("\n")}`
        : "",
      result.mathBreakdown
        ? `HITUNGAN TARGET / SKEMA PROMO:\n${result.mathBreakdown}`
        : "",
      result.promoCopy
        ? `TEKS PROMOSI SIAP PAKAI:\n${result.promoCopy}`
        : "",
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(sections.join("\n\n"));
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    } catch {
      setError("Gagal menyalin ke clipboard.");
    }
  };

  const handleCopyPromo = async () => {
    if (!result?.promoCopy) return;
    try {
      await navigator.clipboard.writeText(result.promoCopy);
      setCopiedPromo(true);
      setTimeout(() => setCopiedPromo(false), 2000);
    } catch {
      setError("Gagal menyalin teks promosi ke clipboard.");
    }
  };

  return (
    <section className="bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold tracking-tight text-text-primary">
                Mukaro AI Advisor
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand/10 text-brand">
                Gemini AI
              </span>
              {isPreLaunch && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300">
                  Mode Kejar Order Pertama
                </span>
              )}
            </div>
            <p className="text-xs text-text-secondary mt-0.5">
              {isPreLaunch
                ? "Siap bantu susun strategi cepat untuk mencetak 10–20 order pertama Anda."
                : `Analisis otomatis dari data penjualan 30 hari terakhir (${formatRupiah(
                    currentRevenue
                  )}, ${metrics.totalTransactions ?? 0} transaksi).`}
            </p>
          </div>
        </div>

        {result && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border-subtle bg-subtle text-xs font-semibold text-text-primary hover:border-brand transition w-fit"
          >
            {copiedAll ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#059669]" />
                <span className="text-[#059669]">Tersalin!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Semua</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Target & Days Inputs + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-4">
          <label className="block text-xs font-semibold text-text-secondary mb-1.5">
            Target Omzet Periode Ini (Rp)
          </label>
          <input
            type="number"
            min={0}
            step={50000}
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
            placeholder="Contoh: 15000000"
            className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-border-subtle text-sm font-mono tabular-nums text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-brand transition"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-semibold text-text-secondary mb-1.5">
            Sisa Hari
          </label>
          <input
            type="number"
            min={0}
            max={365}
            value={daysInput}
            onChange={(e) => setDaysInput(e.target.value)}
            placeholder="7"
            className="w-full px-3.5 py-2.5 rounded-xl bg-subtle border border-border-subtle text-sm font-mono tabular-nums text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-brand transition"
          />
        </div>

        <div className="lg:col-span-6 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => runAdvisor("audit")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition disabled:opacity-60 ${
              activeMode === "audit"
                ? "bg-brand-hover text-white"
                : "bg-brand hover:bg-brand-hover text-white"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{isPreLaunch ? "Playbook Order Pertama" : "Audit Penjualan"}</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => runAdvisor("target")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition disabled:opacity-60 ${
              activeMode === "target"
                ? "bg-brand/10 border-brand text-brand"
                : "bg-subtle border-border-subtle text-text-primary hover:border-brand"
            }`}
          >
            <Target className="w-3.5 h-3.5 text-brand" />
            <span>Strategi Kejar Target</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => runAdvisor("promo")}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border transition disabled:opacity-60 ${
              activeMode === "promo"
                ? "bg-brand/10 border-brand text-brand"
                : "bg-subtle border-border-subtle text-text-primary hover:border-brand"
            }`}
          >
            <Megaphone className="w-3.5 h-3.5 text-brand" />
            <span>Ide Promo &amp; Caption</span>
          </button>
        </div>
      </div>

      {/* Free-form Question */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runAdvisor("chat");
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <div className="relative flex-1">
          <MessageSquare className="w-4 h-4 text-text-secondary absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Lagi stuck? Tanya apa saja, misal: 'Cara naikin penjualan jam 2 siang gimana?'"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-subtle border border-border-subtle text-sm text-text-primary placeholder:text-text-secondary focus:outline-none focus:border-brand transition"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-text-primary text-surface text-xs font-bold hover:opacity-90 transition disabled:opacity-60 shrink-0"
        >
          {loading && activeMode === "chat" ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Send className="w-3.5 h-3.5" />
          )}
          <span>Tanya AI</span>
        </button>
      </form>

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="p-6 rounded-xl bg-subtle border border-border-subtle flex items-center justify-center gap-3 text-xs font-semibold text-text-secondary">
          <Loader2 className="w-4 h-4 animate-spin text-brand" />
          <span>Mukaro AI sedang menyusun strategi terbaik untuk {outletName}...</span>
        </div>
      )}

      {/* Result State */}
      {!loading && result && (
        <div className="space-y-4 pt-1">
          {/* Headline */}
          {result.headline && (
            <div className="p-4 rounded-xl bg-brand/10 border border-brand/25 flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand text-white flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand">
                  Fokus Utama
                </p>
                <p className="text-sm sm:text-base font-extrabold text-text-primary leading-snug mt-0.5">
                  {result.headline}
                </p>
              </div>
            </div>
          )}

          {/* Diagnosis & Peluang Terbesar */}
          {result.diagnosis && (
            <div className="p-4 rounded-xl bg-subtle border border-border-subtle space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand">
                Diagnosis &amp; Peluang Terbesar
              </p>
              <p className="text-sm leading-relaxed text-text-primary whitespace-pre-line">
                {result.diagnosis}
              </p>
            </div>
          )}

          {/* Action Plan & Math Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {result.actionPlan.length > 0 && (
              <div
                className={`${
                  result.mathBreakdown ? "lg:col-span-7" : "lg:col-span-12"
                } p-4 rounded-xl bg-subtle border border-border-subtle space-y-3`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                  <ListChecks className="w-4 h-4 text-[#059669]" />
                  <span>Langkah Eksekusi Hari Ini</span>
                </div>
                <ol className="space-y-2.5">
                  {result.actionPlan.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs text-text-primary leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-[#059669] font-mono font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {result.mathBreakdown && (
              <div
                className={`${
                  result.actionPlan.length > 0
                    ? "lg:col-span-5"
                    : "lg:col-span-12"
                } p-4 rounded-xl bg-brand/10 border border-brand/25 space-y-2`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-brand">
                  <Calculator className="w-4 h-4" />
                  <span>Hitungan Target / Skema Promo</span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-text-primary whitespace-pre-line">
                  {result.mathBreakdown}
                </p>
              </div>
            )}
          </div>

          {/* Teks Promosi Siap Pakai */}
          {result.promoCopy && (
            <div className="p-4 rounded-xl bg-subtle border border-border-subtle space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-text-primary">
                  <Megaphone className="w-4 h-4 text-amber-500" />
                  <span>Teks Promosi Siap Pakai (WA / IG / TikTok)</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPromo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface text-[11px] font-semibold text-text-primary hover:border-brand transition"
                >
                  {copiedPromo ? (
                    <>
                      <Check className="w-3 h-3 text-[#059669]" />
                      <span className="text-[#059669]">Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Salin Teks Promo</span>
                    </>
                  )}
                </button>
              </div>
              <div className="p-3.5 rounded-xl bg-surface border border-border-subtle text-xs sm:text-sm text-text-primary leading-relaxed whitespace-pre-line">
                {result.promoCopy}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
