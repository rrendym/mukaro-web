"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChefHat,
  CreditCard,
  Menu as MenuIcon,
  MonitorSmartphone,
  QrCode,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

const ADMIN_WA_URL =
  "https://wa.me/6282118699431?text=Halo%20Admin%20Mukaro%2C%20saya%20tertarik%20dengan%20paket%20Enterprise%20Mukaro%20untuk%20usaha%20saya.";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#ffffff] text-[#131b2b] flex flex-col font-sans">
      {/* 1. Sticky Top Navbar */}
      <header className="sticky top-0 z-40 h-16 bg-[#ffffff]/95 backdrop-blur-md border-b border-[#cbd5e1]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          {/* Left: Official M Box + Mukaro */}
          <Link href="/" className="inline-flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#2563eb] text-white font-black text-base flex items-center justify-center tracking-tight">
              M
            </span>
            <span className="text-lg font-extrabold tracking-[-0.03em] text-[#131b2b]">
              Mukaro
            </span>
          </Link>

          {/* Center (Desktop): Segmented Pill Container */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center rounded-full bg-[#f1f5f9] p-1 border border-[#cbd5e1]/60"
          >
            {[
              { href: "#fitur", label: "Fitur" },
              { href: "#harga", label: "Harga" },
              { href: "#affiliate", label: "Affiliate" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavScroll(e, item.href)}
                className="px-4 py-1.5 rounded-full text-sm font-medium text-[#131b2b] hover:bg-[#ffffff] transition whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: Masuk + Daftar Sekarang */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="px-3 py-2 text-sm font-medium text-[#131b2b] hover:text-[#2563eb] transition whitespace-nowrap"
            >
              Masuk
            </Link>
            <Link
              href="/login"
              className="px-5 py-2 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-medium transition whitespace-nowrap"
            >
              Daftar Sekarang
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg border border-[#cbd5e1] text-[#131b2b]"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <MenuIcon className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#ffffff] border-b border-[#cbd5e1] px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-[#131b2b]">
              <a
                href="#fitur"
                onClick={(e) => handleNavScroll(e, "#fitur")}
                className="py-1.5"
              >
                Fitur
              </a>
              <a
                href="#harga"
                onClick={(e) => handleNavScroll(e, "#harga")}
                className="py-1.5"
              >
                Harga
              </a>
              <a
                href="#affiliate"
                onClick={(e) => handleNavScroll(e, "#affiliate")}
                className="py-1.5"
              >
                Affiliate
              </a>
            </div>
            <div className="pt-3 border-t border-[#cbd5e1] grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                className="py-2.5 rounded-full border border-[#131b2b] text-center text-sm font-medium text-[#131b2b]"
              >
                Masuk
              </Link>
              <Link
                href="/login"
                className="py-2.5 rounded-full bg-[#2563eb] text-center text-sm font-medium text-white"
              >
                Daftar Sekarang
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* 2. Hero Section (Centered Stack, max-w-[1200px], bg #ffffff) */}
        <section className="py-16 md:py-20 px-4 sm:px-6 bg-[#ffffff]">
          <div className="max-w-[1200px] mx-auto space-y-12">
            <div className="text-center max-w-4xl mx-auto space-y-5">
              <h1 className="text-4xl sm:text-6xl lg:text-[76px] font-black uppercase leading-[0.92] tracking-[-0.035em] text-[#131b2b]">
                ORDER QR, KASIR POS, DAN DAPUR DALAM SATU LAYAR.
              </h1>

              <p className="text-base sm:text-lg text-[#454745] max-w-2xl mx-auto leading-[1.5]">
                Sistem operasional restoran, kafe, dan multi-outlet yang rapi,
                cepat, dan siap pakai.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                <Link
                  href="/login"
                  className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm sm:text-base font-medium transition inline-flex items-center justify-center gap-2"
                >
                  <span>Mulai Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#harga"
                  onClick={(e) => handleNavScroll(e, "#harga")}
                  className="text-sm sm:text-base font-medium text-[#131b2b] underline underline-offset-4 hover:text-[#2563eb] transition"
                >
                  Lihat Paket
                </a>
              </div>
            </div>

            {/* Real Product Mockup Showcase: Phone QR Order + Tablet POS + QR Table Stand */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* (a) Mobile Phone QR Order Mockup */}
              <div className="lg:col-span-4 rounded-[10px] border border-[#cbd5e1] bg-[#f1f5f9] p-5 flex flex-col justify-between">
                <div className="rounded-[10px] bg-[#ffffff] border border-[#cbd5e1] p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#cbd5e1]/60 pb-2.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5b91a3]">
                        QR Self-Order
                      </p>
                      <p className="text-sm font-bold text-[#131b2b]">
                        Meja 04 • Kopi Senja
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#cfeae0] text-[#131b2b] text-[10px] font-bold">
                      Aktif
                    </span>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        name: "Es Kopi Susu Gula Aren",
                        note: "Less Sugar • Regular",
                        price: "Rp 24.000",
                      },
                      {
                        name: "Croissant Butter Hangat",
                        note: "Panaskan",
                        price: "Rp 22.000",
                      },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#f1f5f9] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#131b2b] truncate">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#6a6c6a]">
                            {item.note}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#131b2b] whitespace-nowrap">
                          {item.price}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-1 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] text-[#6a6c6a]">Total Order</p>
                      <p className="text-sm font-extrabold text-[#131b2b]">
                        Rp 46.000
                      </p>
                    </div>
                    <span className="px-4 py-2 rounded-full bg-[#2563eb] text-white text-xs font-medium inline-flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Pesan Sekarang
                    </span>
                  </div>
                </div>
              </div>

              {/* (b) Tablet Kasir POS Mockup */}
              <div className="lg:col-span-5 rounded-[10px] border border-[#cbd5e1] bg-[#f1f5f9] p-5 flex flex-col justify-between">
                <div className="rounded-[10px] bg-[#ffffff] border border-[#cbd5e1] p-4 space-y-3 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#cbd5e1]/60 pb-2.5">
                    <div className="flex items-center gap-2">
                      <MonitorSmartphone className="w-4 h-4 text-[#2f4a63]" />
                      <p className="text-sm font-bold text-[#131b2b]">
                        Kasir POS • Antrean Pesanan
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#cfeae0] text-[#131b2b] text-[10px] font-bold">
                      3 Order Aktif
                    </span>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        orderNo: "#ORD-104",
                        source: "Meja 04 • QRIS Lunas",
                        status: "Diproses Dapur",
                        statusCls: "bg-[#cfeae0] text-[#131b2b]",
                      },
                      {
                        orderNo: "#ORD-105",
                        source: "Take Away • Tunai",
                        status: "Menunggu Bayar",
                        statusCls: "bg-[#f1f5f9] text-[#2f4a63]",
                      },
                      {
                        orderNo: "#ORD-106",
                        source: "GoFood • Ojol",
                        status: "Siap Diambil",
                        statusCls: "bg-[#2563eb] text-white",
                      },
                    ].map((ord) => (
                      <div
                        key={ord.orderNo}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#cbd5e1]/70 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#131b2b]">
                            {ord.orderNo}
                          </p>
                          <p className="text-[11px] text-[#6a6c6a] truncate">
                            {ord.source}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${ord.statusCls}`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#cbd5e1]/60 flex items-center justify-between text-xs">
                    <span className="text-[#454745] font-medium inline-flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#5b91a3]" />
                      QRIS &amp; Tunai Sinkron
                    </span>
                    <span className="font-bold text-[#131b2b]">0% Komisi</span>
                  </div>
                </div>
              </div>

              {/* (c) Table QR Stand Card */}
              <div className="lg:col-span-3 rounded-[10px] border border-[#cbd5e1] bg-[#131b2b] text-white p-5 flex flex-col items-center justify-center text-center space-y-3">
                <span className="px-3 py-1 rounded-full bg-[#cfeae0] text-[#131b2b] text-[10px] font-bold tracking-wider uppercase">
                  SCAN MEJA
                </span>
                <div className="w-28 h-28 rounded-[10px] bg-[#ffffff] p-3 flex items-center justify-center">
                  <QrCode className="w-20 h-20 text-[#131b2b]" strokeWidth={1.6} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-white">Meja Nomor 04</p>
                  <p className="text-xs text-[#cfeae0]">
                    Scan untuk lihat menu &amp; bayar
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Section Alur Kerja (#fitur, full-bleed #cfeae0/45, py-16 md:py-20) */}
        <section
          id="fitur"
          className="scroll-mt-20 py-16 md:py-20 px-4 sm:px-6 bg-[#cfeae0]/45 border-y border-[#cbd5e1]/70"
        >
          <div className="max-w-[1200px] mx-auto space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-block rounded-full bg-[#cfeae0] text-[#131b2b] text-xs font-semibold px-3 py-1">
                ALUR KERJA
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#131b2b]">
                Bagaimana Mukaro Mengubah Alur Kerja Resto Anda
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: QrCode,
                  title: "01 / Pelanggan Scan & Order",
                  desc: "Pesan & bayar langsung dari meja tanpa antre.",
                },
                {
                  icon: MonitorSmartphone,
                  title: "02 / Kasir POS Terima & Proses",
                  desc: "Kelola pesanan, kasir, dan laporan dari satu alat.",
                },
                {
                  icon: ChefHat,
                  title: "03 / Layar Dapur Mulai Masak",
                  desc: "Pesanan terkirim otomatis ke layar juru masak tanpa kertas.",
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-[10px] bg-[#ffffff] border border-[#cbd5e1] p-6 space-y-4"
                  >
                    <div className="w-11 h-11 rounded-[10px] bg-[#f1f5f9] border border-[#cbd5e1]/80 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#2f4a63]" strokeWidth={2} />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold tracking-[-0.02em] text-[#131b2b]">
                        {step.title}
                      </h3>
                      <p className="text-base text-[#454745] leading-[1.5]">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Dark Section Card — Manajemen Multi-Outlet */}
        <section className="py-16 md:py-20 px-4 sm:px-6 bg-[#ffffff]">
          <div className="max-w-[1200px] mx-auto rounded-[28px] bg-[#131b2b] p-8 md:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Text */}
              <div className="lg:col-span-6 space-y-5">
                <span className="inline-block rounded-full bg-[#cfeae0] text-[#131b2b] text-xs font-semibold px-3 py-1">
                  MANAJEMEN MULTI-OUTLET
                </span>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-white">
                  Pantau Semua Cabang dari Satu Dashboard.
                </h2>
                <p className="text-base text-[#cbd5e1] leading-[1.5]">
                  Atur menu, cek stok, dan monitor omzet harian banyak outlet
                  dari satu dashboard pusat.
                </p>
                <div className="pt-1">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-medium transition"
                  >
                    <span>Coba Multi-Outlet</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Inset White Card */}
              <div className="lg:col-span-6 rounded-[10px] bg-[#ffffff] p-4 sm:p-5 text-[#131b2b] space-y-4">
                <div className="flex items-center justify-between border-b border-[#cbd5e1] pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#2563eb]" />
                    <span className="text-sm font-bold text-[#131b2b]">
                      Multi-Outlet Dashboard
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#cfeae0] text-[#131b2b] text-[10px] font-bold">
                    Live Sync
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-[10px] bg-[#f1f5f9] border border-[#cbd5e1]/80 p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-[#6a6c6a]">
                      Cabang Bandung
                    </p>
                    <p className="text-lg font-extrabold text-[#131b2b]">
                      Rp 4.850.000
                    </p>
                    <p className="text-[11px] font-medium text-[#2f4a63]">
                      94 transaksi • Stok aman
                    </p>
                  </div>
                  <div className="rounded-[10px] bg-[#f1f5f9] border border-[#cbd5e1]/80 p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-[#6a6c6a]">
                      Cabang Jakarta
                    </p>
                    <p className="text-lg font-extrabold text-[#131b2b]">
                      Rp 6.210.000
                    </p>
                    <p className="text-[11px] font-medium text-[#2f4a63]">
                      128 transaksi • 3 kasir aktif
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <p className="text-xs font-bold text-[#6a6c6a] uppercase tracking-wider">
                    Aktivitas Terbaru
                  </p>
                  {[
                    "Cabang Jakarta • Order QR #ORD-208 selesai dibayar",
                    "Cabang Bandung • Stok Biji Kopi diperbarui oleh Kasir",
                  ].map((act) => (
                    <div
                      key={act}
                      className="flex items-center gap-2 text-xs text-[#454745] bg-[#f1f5f9] rounded-lg px-3 py-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb] shrink-0" />
                      <span className="truncate">{act}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Section Paket Harga (#harga, bg #ffffff, py-16 md:py-20) */}
        <section
          id="harga"
          className="scroll-mt-20 py-16 md:py-20 px-4 sm:px-6 bg-[#ffffff]"
        >
          <div className="max-w-[1200px] mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-2.5">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-[#131b2b]">
                Pilih Paket yang Sesuai untuk Bisnis Anda.
              </h2>
              <p className="text-base text-[#454745]">
                Semua paket sudah termasuk update gratis selamanya.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {/* Starter */}
              <div className="rounded-[10px] bg-[#f1f5f9] border border-[#cbd5e1] p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-[#131b2b]">
                      Starter
                    </h3>
                    <p className="text-sm text-[#6a6c6a]">
                      Cocok untuk usaha rintisan &amp; outlet tunggal.
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#131b2b]">
                      Rp 29.000
                    </span>
                    <span className="text-sm text-[#6a6c6a]">/ bln</span>
                  </div>
                  <p className="text-sm font-medium text-[#454745] pt-2 border-t border-[#cbd5e1]">
                    1 Cabang &bull; Kasir Standar &bull; QR Menu
                  </p>
                  <ul className="space-y-2 text-sm text-[#454745]">
                    {[
                      "1 Cabang aktif",
                      "Kasir POS Standar",
                      "QR Menu Digital",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#2f4a63] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-2.5 px-5 rounded-full border border-[#131b2b] text-[#131b2b] hover:bg-[#131b2b] hover:text-white text-center text-sm font-medium transition"
                >
                  Pilih Starter
                </Link>
              </div>

              {/* Pro */}
              <div className="relative rounded-[10px] bg-[#131b2b] text-white p-6 flex flex-col justify-between gap-6">
                <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#2563eb] text-white text-[10px] font-bold tracking-wider uppercase">
                  TERPOPULER
                </span>
                <div className="space-y-4">
                  <div className="space-y-1 pr-20">
                    <h3 className="text-xl font-bold text-white">Pro</h3>
                    <p className="text-sm text-[#cbd5e1]">
                      Pilihan utama kafe &amp; resto bertumbuh.
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white">
                      Rp 69.000
                    </span>
                    <span className="text-sm text-[#cbd5e1]">/ bln</span>
                  </div>
                  <p className="text-sm font-medium text-[#cfeae0] pt-2 border-t border-white/15">
                    1 Cabang &bull; QR Order Mandiri &bull; Kasir POS Lengkap
                    &bull; Kitchen Display
                  </p>
                  <ul className="space-y-2 text-sm text-slate-200">
                    {[
                      "1 Cabang aktif",
                      "QR Order Mandiri per Meja",
                      "Kasir POS Lengkap & Ojol",
                      "Kitchen Display Real-Time",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#cfeae0] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-2.5 px-5 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-center text-sm font-medium transition"
                >
                  Mulai Uji Coba Gratis
                </Link>
              </div>

              {/* Enterprise */}
              <div className="rounded-[10px] bg-[#f1f5f9] border border-[#cbd5e1] p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-[#131b2b]">
                      Enterprise
                    </h3>
                    <p className="text-sm text-[#6a6c6a]">
                      Untuk jaringan multi-cabang &amp; food court.
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-[#131b2b]">
                      Rp 149.000
                    </span>
                    <span className="text-sm text-[#6a6c6a]">/ bln</span>
                  </div>
                  <p className="text-sm font-medium text-[#454745] pt-2 border-t border-[#cbd5e1]">
                    Hingga 5 Cabang &bull; Multi-Outlet Dashboard &bull; Hak
                    Akses Karyawan
                  </p>
                  <ul className="space-y-2 text-sm text-[#454745]">
                    {[
                      "Hingga 5 Cabang aktif",
                      "Multi-Outlet Dashboard Pusat",
                      "Hak Akses Owner & Karyawan",
                    ].map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#2f4a63] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={ADMIN_WA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-5 rounded-full border border-[#131b2b] text-[#131b2b] hover:bg-[#131b2b] hover:text-white text-center text-sm font-medium transition"
                >
                  Hubungi Kami
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 6. Section Program Affiliate (#affiliate) & Footer (bg #131b2b, text white) */}
      <footer
        id="affiliate"
        className="scroll-mt-20 bg-[#131b2b] text-white pt-16 pb-10 px-4 sm:px-6"
      >
        <div className="max-w-[1200px] mx-auto space-y-12">
          {/* Top 2-Column Affiliate Highlight */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f4a63] text-[#cfeae0] text-xs font-semibold px-3 py-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PROGRAM PARTNER AFFILIATE</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] text-white">
                Dapatkan Komisi 30% dari Setiap Rekomendasi.
              </h2>
              <p className="text-base text-[#cbd5e1] leading-[1.5] max-w-xl">
                Komisi 30% untuk transaksi pertama klien baru Anda (Maksimal Rp
                100.000 untuk paket 6 bulan, Rp 200.000 untuk paket tahunan).
              </p>
              <div className="pt-1">
                <Link
                  href="/affiliate"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-medium transition"
                >
                  <span>Gabung Program Affiliate</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right: White Phone/Card Mockup */}
            <div className="lg:col-span-5">
              <div className="rounded-[10px] bg-[#ffffff] text-[#131b2b] p-5 space-y-4 max-w-md lg:ml-auto">
                <div className="flex items-center justify-between border-b border-[#cbd5e1] pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#2563eb]" />
                    <span className="text-sm font-bold">
                      Komisi Affiliate 30%
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#cfeae0] text-[#131b2b] text-[10px] font-bold">
                    Transaksi Pertama
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg bg-[#f1f5f9] p-3">
                    <p className="text-[11px] text-[#6a6c6a]">Cap 6 Bulan</p>
                    <p className="text-base font-extrabold text-[#131b2b]">
                      Maks. Rp 100.000
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#f1f5f9] p-3">
                    <p className="text-[11px] text-[#6a6c6a]">Cap Tahunan</p>
                    <p className="text-base font-extrabold text-[#131b2b]">
                      Maks. Rp 200.000
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-[#cfeae0]/50 px-3 py-2 text-xs text-[#131b2b] font-medium">
                  Outlet rujukan mendapat total 28 hari trial gratis.
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Footer Bar */}
          <div className="pt-8 border-t border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#2563eb] text-white font-black text-sm flex items-center justify-center">
                  M
                </span>
                <span className="text-base font-extrabold text-white">
                  Mukaro
                </span>
              </Link>
              <p className="text-xs text-[#cbd5e1]">
                &copy; 2026 Mukaro. Hak Cipta Dilindungi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-[#cbd5e1]">
              <a
                href="#fitur"
                onClick={(e) => handleNavScroll(e, "#fitur")}
                className="hover:text-white transition"
              >
                Fitur
              </a>
              <a
                href="#harga"
                onClick={(e) => handleNavScroll(e, "#harga")}
                className="hover:text-white transition"
              >
                Harga
              </a>
              <Link href="/affiliate" className="hover:text-white transition">
                Affiliate
              </Link>
              <Link href="/login" className="hover:text-white transition">
                Masuk
              </Link>
            </div>

            <Link
              href="/kopi-senja"
              className="px-4 py-2 rounded-full bg-[#2f4a63] hover:bg-[#5b91a3] text-[#cfeae0] hover:text-white text-xs font-semibold transition"
            >
              Demo Outlet Mukaro &rarr;
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
