import React from "react";

export default function MenuManagerLoading() {
  return (
    <div className="space-y-5 animate-pulse" aria-busy="true" aria-label="Memuat Menu & Kategori...">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
          <div className="h-3.5 w-64 rounded-lg bg-slate-200/60 dark:bg-slate-800/70" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-32 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
          <div className="h-10 w-32 rounded-xl bg-slate-200/80 dark:bg-slate-800" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-white/80 dark:bg-[#111827] rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3.5"
          >
            <div className="w-16 h-16 rounded-xl bg-slate-200/80 dark:bg-slate-800 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 rounded bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-3.5 w-1/2 rounded bg-slate-200/60 dark:bg-slate-800/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
