import React from "react";

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Memuat halaman...">
      {/* Header skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-56 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
          <div className="h-3.5 w-72 rounded-lg bg-slate-200/60 dark:bg-slate-800/70" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-slate-200/80 dark:bg-slate-800 shrink-0" />
      </div>

      {/* KPI cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white/80 dark:bg-[#111827] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-3"
          >
            <div className="h-3.5 w-24 rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="h-7 w-32 rounded-lg bg-slate-200 dark:bg-slate-700" />
            <div className="h-3 w-20 rounded bg-slate-200/60 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>

      {/* Main content panel skeleton */}
      <div className="bg-white/80 dark:bg-[#111827] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="h-5 w-40 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
