import React from "react";

export default function OrdersLoading() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Memuat Pesanan Live...">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
          <div className="h-3.5 w-64 rounded-lg bg-slate-200/60 dark:bg-slate-800/70" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-28 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
          <div className="h-10 w-28 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-white/80 dark:bg-[#111827] rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 space-y-3"
          >
            <div className="flex justify-between items-center">
              <div className="h-5 w-24 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-5 w-20 rounded-full bg-slate-200/60 dark:bg-slate-800/70" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-4 w-3/4 rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
            <div className="h-9 w-full rounded-xl bg-slate-200/70 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
