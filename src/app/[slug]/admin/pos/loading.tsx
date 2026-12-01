import React from "react";

export default function PosLoading() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-pulse" aria-busy="true" aria-label="Memuat Kasir POS...">
      {/* Left: Menu catalog skeleton */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="h-11 flex-1 rounded-full bg-white/90 dark:bg-[#111827] border border-slate-200/80 dark:border-slate-800" />
          <div className="h-11 w-28 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
        </div>
        <div className="flex gap-2 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-9 w-24 rounded-full bg-slate-200/70 dark:bg-slate-800 shrink-0" />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-white/80 dark:bg-[#111827] rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden"
            >
              <div className="aspect-square bg-slate-200/70 dark:bg-slate-800" />
              <div className="p-3 space-y-2">
                <div className="h-4 w-3/4 rounded bg-slate-200/80 dark:bg-slate-800" />
                <div className="h-4 w-1/2 rounded bg-slate-200/60 dark:bg-slate-800/70" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Cart panel skeleton */}
      <div className="bg-white/80 dark:bg-[#111827] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-4 h-[420px]">
        <div className="h-5 w-36 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
        <div className="space-y-2.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          ))}
        </div>
        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="h-5 w-full rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-11 w-full rounded-xl bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    </div>
  );
}
