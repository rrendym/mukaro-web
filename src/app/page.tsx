"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Menu as MenuIcon,
  X,
  QrCode,
  Printer,
  MessageCircle,
  CreditCard,
  Bike,
  UtensilsCrossed,
  ShoppingBag,
  Zap,
  Sparkles,
  Store as StoreIcon,
  Handshake,
  Smartphone,
  ReceiptText,
  PackageCheck,
  BarChart3,
  ChefHat,
  FileSpreadsheet,
} from "lucide-react";
import { MukaroLogo } from "@/components/MukaroLogo";
import { HeroNotation } from "@/components/HeroNotation";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  DEFAULT_LANDING_PROMO,
  LANDING_PROMO_KEY,
  LandingPromoConfig,
  mergeLandingPromo,
} from "@/lib/promo-settings";
import {
  HeroDashboardMockup,
  QrMenuMockup,
  PosCashierMockup,
  LiveKitchenMockup,
  RecipeStockMockup,
  StepInputMenuMini,
  StepPrintQrMini,
  StepMonitorSalesMini,
} from "@/components/landing/ProductMockups";

const ADMIN_WA_URL =
  "https://wa.me/6282118699431?text=Halo%20Admin%20Mukaro%2C%20saya%20tertarik%20pakai%20sistem%20QR%20Self-Order%20%26%20POS%20untuk%20usaha%20saya.";

const ECOSYSTEM_ROW_1 = [
  { name: "GoFood", icon: Bike },
  { name: "GrabFood", icon: ShoppingBag },
  { name: "ShopeeFood", icon: UtensilsCrossed },
];

const ECOSYSTEM_ROW_2 = [
  { name: "QRIS", icon: QrCode },
  { name: "Midtrans", icon: CreditCard },
  { name: "WhatsApp", icon: MessageCircle },
  { name: "Thermal 58mm", icon: Printer },
];

const ECOSYSTEM_ALL = [...ECOSYSTEM_ROW_1, ...ECOSYSTEM_ROW_2];

const FAQS = [
  {
    q: "Apakah QRIS di Mukaro dikenakan potongan tambahan dari Mukaro?",
    a: "Tidak. Mukaro mengenakan 0% potongan komisi transaksi. Dana QRIS langsung masuk ke akun Midtrans atau rekening QRIS Statis milik usaha Anda sendiri.",
  },
  {
    q: "Bagaimana jika kedai belum punya akun Midtrans?",
    a: "Anda tetap bisa langsung berjualan dengan mengunggah gambar QRIS Statis toko atau menerima pembayaran tunai di kasir.",
  },
  {
    q: "Apakah bisa cetak struk ke printer thermal 58mm?",
    a: "Bisa. Mukaro menyediakan pratinjau dan layout cetak khusus kertas thermal 58mm langsung dari browser di HP, tablet, maupun laptop kasir.",
  },
  {
    q: "Apakah perlu beli perangkat kasir (hardware) khusus?",
    a: "Tidak perlu. Mukaro berjalan 100% di browser modern — cocok untuk Kedai Kopi, Resto, Warmindo, hingga Food Court memakai tablet, laptop, atau HP yang sudah ada.",
  },
  {
    q: "Bagaimana jika koneksi internet di outlet sedang lambat?",
    a: "Tampilan menu customer dioptimalkan ringan dengan kompresi gambar otomatis di bawah 200KB sehingga tetap cepat dibuka lewat jaringan seluler.",
  },
  {
    q: "Bisakah membedakan harga menu Dine-in dengan GoFood/GrabFood?",
    a: "Bisa. Setiap menu memiliki kolom Harga Reguler dan Harga Khusus Ojol yang otomatis aktif saat kasir memilih channel GoFood, GrabFood, atau ShopeeFood.",
  },
  {
    q: "Apakah ada masa coba gratis sebelum berlangganan?",
    a: "Ya, setiap outlet baru otomatis mendapatkan masa uji coba gratis penuh selama 1 bulan pertama (30 hari) tanpa perlu kartu kredit.",
  },
  {
    q: "Apakah data stok bahan baku dan order aman jika masa aktif habis?",
    a: "Seluruh data menu, resep, dan riwayat transaksi tersimpan aman. Setelah perpanjangan aktif kembali, Anda langsung bisa melanjutkan operasional.",
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<
    "monthly" | "semiannual" | "yearly"
  >("monthly");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showFloatingActions, setShowFloatingActions] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [promoTab, setPromoTab] = useState<"owner" | "affiliate">("owner");
  const [promoConfig, setPromoConfig] = useState<LandingPromoConfig>(
    DEFAULT_LANDING_PROMO
  );
  const headerRef = useRef<HTMLElement>(null);
  const scrollTimerRef = useRef<number | undefined>(undefined);
  const stepsSectionRef = useRef<HTMLElement>(null);
  const stepsViewportRef = useRef<HTMLDivElement>(null);
  const stepsTrackRef = useRef<HTMLDivElement>(null);
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    let active = true;

    const onScroll = () => {
      setShowFloatingActions(window.scrollY > 80);
    };

    const loadPromo = async () => {
      let config = DEFAULT_LANDING_PROMO;
      if (isSupabaseConfigured()) {
        try {
          const supabase = createClient();
          const { data } = await supabase
            .from("app_settings")
            .select("value")
            .eq("key", LANDING_PROMO_KEY)
            .maybeSingle();
          if (data?.value) {
            config = mergeLandingPromo(data.value);
          }
        } catch {
          // Fallback to default config if app_settings is unavailable
        }
      }

      if (!active) return;
      setPromoConfig(config);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    void loadPromo();

    return () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      if (scrollTimerRef.current !== undefined) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const section = stepsSectionRef.current;
    const viewport = stepsViewportRef.current;
    const track = stepsTrackRef.current;
    if (!section || !viewport || !track) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - viewport.clientWidth);
        if (getScrollDistance() <= 0) return;

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 65%",
            end: "bottom 35%",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  const handleNavScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    const wasMobileOpen = mobileMenuOpen;
    setMobileMenuOpen(false);
    setActiveSection(href);

    if (scrollTimerRef.current !== undefined) {
      window.clearTimeout(scrollTimerRef.current);
    }

    scrollTimerRef.current = window.setTimeout(
      () => {
        const target = document.querySelector(href);
        if (!target) return;
        const navHeight = headerRef.current?.offsetHeight || 64;
        const targetY = Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY - navHeight - 4
        );
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        window.scrollTo({
          top: targetY,
          behavior: reduced ? "auto" : "smooth",
        });
      },
      wasMobileOpen ? 60 : 0
    );
  };

  const activeMonthlyAmounts = {
    starter:
      billingCycle === "monthly"
        ? 49000
        : billingCycle === "semiannual"
          ? 41500
          : 34000,
    pro:
      billingCycle === "monthly"
        ? 59000
        : billingCycle === "semiannual"
          ? 50000
          : 41000,
    enterprise:
      billingCycle === "monthly"
        ? 199000
        : billingCycle === "semiannual"
          ? 169000
          : 139000,
  };

  const billedTotalAmounts = {
    starter:
      billingCycle === "monthly"
        ? 49000
        : billingCycle === "semiannual"
          ? 249000
          : 408000,
    pro:
      billingCycle === "monthly"
        ? 59000
        : billingCycle === "semiannual"
          ? 300000
          : 492000,
    enterprise:
      billingCycle === "monthly"
        ? 199000
        : billingCycle === "semiannual"
          ? 1014000
          : 1668000,
  };

  const originalAmounts = {
    starter:
      billingCycle === "monthly"
        ? 79000
        : billingCycle === "semiannual"
          ? 49000 * 6
          : 49000 * 12,
    pro:
      billingCycle === "monthly"
        ? 99000
        : billingCycle === "semiannual"
          ? 59000 * 6
          : 59000 * 12,
    enterprise:
      billingCycle === "monthly"
        ? 299000
        : billingCycle === "semiannual"
          ? 199000 * 6
          : 199000 * 12,
  };

  const strikeSuffix =
    billingCycle === "monthly"
      ? "/bln"
      : billingCycle === "semiannual"
        ? "/6bln"
        : "/tahun";

  const formatIdr = (val: number) => `Rp ${val.toLocaleString("id-ID")}`;
  const formatSavings = (strike: number, billed: number) =>
    billingCycle === "yearly"
      ? "Hemat 30%"
      : billingCycle === "semiannual"
        ? "Hemat 15%"
        : `Hemat ${Math.round(((strike - billed) / strike) * 100)}%`;

  const pricing = {
    starter: formatIdr(activeMonthlyAmounts.starter),
    pro: formatIdr(activeMonthlyAmounts.pro),
    enterprise: formatIdr(activeMonthlyAmounts.enterprise),
  };

  const originalPricing = {
    starter: `${formatIdr(originalAmounts.starter)}${strikeSuffix}`,
    pro: `${formatIdr(originalAmounts.pro)}${strikeSuffix}`,
    enterprise: `${formatIdr(originalAmounts.enterprise)}${strikeSuffix}`,
  };

  const savingsBadge = {
    starter: formatSavings(originalAmounts.starter, billedTotalAmounts.starter),
    pro: formatSavings(originalAmounts.pro, billedTotalAmounts.pro),
    enterprise: formatSavings(
      originalAmounts.enterprise,
      billedTotalAmounts.enterprise
    ),
  };

  const billedNote = {
    starter:
      billingCycle === "semiannual"
        ? "Total paket Rp 249.000/6bln"
        : "Total paket Rp 408.000/tahun",
    pro:
      billingCycle === "semiannual"
        ? "Total paket Rp 300.000/6bln"
        : "Total paket Rp 492.000/tahun",
    enterprise:
      billingCycle === "semiannual"
        ? "Total paket Rp 1.014.000/6bln"
        : "Total paket Rp 1.668.000/tahun",
  };

  const billingNote =
    billingCycle === "monthly"
      ? "Paket bulanan fleksibel • 0% komisi transaksi"
      : billingCycle === "semiannual"
        ? "Bayar per 6 bulan • Hemat 15% dibanding bulanan"
        : "Bayar per tahun • Hemat 30% dibanding bulanan";

  const leftFaqs = FAQS.slice(0, 4);
  const rightFaqs = FAQS.slice(4, 8);

  const renderFaqCard = (item: { q: string; a: string }, idx: number) => {
    const isOpen = openFaqIdx === idx;
    return (
      <div
        key={item.q}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
          className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 cursor-pointer"
        >
          <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {item.q}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {isOpen && (
          <div className="animate-dropdown-enter px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed border-t border-slate-200 dark:border-slate-800 pt-3">
            {item.a}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#ffffff] dark:bg-[#0e0f0c] text-[#0e0f0c] dark:text-white flex flex-col">
      {/* 1. Minimalist Sticky Navbar */}
      <header
        ref={headerRef}
        className="animate-nav-enter sticky top-0 z-40 bg-[#ffffff]/95 dark:bg-[#0e0f0c]/95 backdrop-blur-md border-b border-[#e8ebe6] dark:border-[#1f2918]"
      >
        {/* Desktop (lg+): 3-column grid for balanced alignment */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: Official Mukaro Logo */}
          <Link href="/" className="justify-self-start shrink-0">
            <MukaroLogo size="sm" />
          </Link>

          {/* Center: Segmented Pill Nav */}
          <nav className="justify-self-center flex items-center gap-1 p-1 rounded-full bg-[#e8ebe6]/70 dark:bg-[#163300]/50 text-xs font-semibold text-[#454745] dark:text-slate-300 whitespace-nowrap">
            {[
              { href: "#fitur", label: "Fitur" },
              { href: "#ekosistem", label: "Ekosistem" },
              { href: "#cara-kerja", label: "Cara Kerja" },
              { href: "#harga", label: "Harga" },
              { href: "#affiliate-info", label: "Affiliate" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavScroll(e, item.href)}
                className={`px-3.5 py-1.5 rounded-full transition active:scale-95 whitespace-nowrap ${
                  activeSection === item.href
                    ? "bg-[#ffffff] dark:bg-[#163300] text-[#163300] dark:text-[#9fe870] font-bold shadow-2xs"
                    : "hover:text-[#163300] dark:hover:text-white"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right: CTA buttons */}
          <div className="justify-self-end flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <Link
              href="/login"
              className="px-4 py-2 rounded-full text-sm font-semibold text-[#163300] dark:text-slate-100 hover:bg-[#e8ebe6] dark:hover:bg-[#163300]/60 transition whitespace-nowrap"
            >
              Masuk
            </Link>
            <Link
              href="/login"
              className="px-5 py-2 rounded-full bg-[#163300] hover:bg-[#054d28] dark:bg-[#9fe870] dark:hover:bg-[#b5f08d] text-white dark:text-[#163300] text-sm font-bold transition whitespace-nowrap"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>

        {/* Mobile & Tablet (< lg) top bar */}
        <div className="lg:hidden max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="shrink-0">
            <MukaroLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#163300] dark:text-slate-100 hover:bg-[#e8ebe6] transition"
            >
              Masuk
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-1.5 rounded-full bg-[#163300] hover:bg-[#054d28] dark:bg-[#9fe870] text-white dark:text-[#163300] text-xs font-bold transition"
            >
              Mulai Gratis
            </Link>
            <Link
              href="/affiliate"
              className="sm:hidden inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#e2f6d5] dark:bg-[#163300] border border-[#054d28]/20 text-[#163300] dark:text-[#9fe870] text-[11px] font-bold transition"
            >
              Affiliate 30%
            </Link>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="p-2 rounded-lg border border-[#2f4a63]/20 dark:border-[#2f4a63] text-[#131b2b] dark:text-slate-100"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <MenuIcon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileMenuOpen && (
          <div className="animate-dropdown-enter lg:hidden border-t border-[#2f4a63]/15 dark:border-[#2f4a63]/60 bg-white dark:bg-[#131b2b] px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-[#2f4a63] dark:text-slate-300">
              <a href="#fitur" onClick={(e) => handleNavScroll(e, "#fitur")} className="py-1.5 hover:text-[#131b2b] dark:hover:text-white">Fitur</a>
              <a href="#ekosistem" onClick={(e) => handleNavScroll(e, "#ekosistem")} className="py-1.5 hover:text-[#131b2b] dark:hover:text-white">Ekosistem</a>
              <a href="#cara-kerja" onClick={(e) => handleNavScroll(e, "#cara-kerja")} className="py-1.5 hover:text-[#131b2b] dark:hover:text-white">Cara Kerja</a>
              <a href="#harga" onClick={(e) => handleNavScroll(e, "#harga")} className="py-1.5 hover:text-[#131b2b] dark:hover:text-white">Harga</a>
              <a href="#faq" onClick={(e) => handleNavScroll(e, "#faq")} className="py-1.5 hover:text-[#131b2b] dark:hover:text-white">FAQ</a>
              <Link
                href="/affiliate"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 inline-flex items-center gap-1.5 text-[#2f4a63] dark:text-[#cfeae0] font-semibold transition"
              >
                <span>Program Affiliate</span>
                <span className="px-2 py-0.5 rounded-full bg-[#cfeae0] dark:bg-[#2f4a63] text-[#131b2b] dark:text-[#cfeae0] text-[10px] font-bold">Komisi 30%</span>
              </Link>
            </div>
            <div className="pt-2 border-t border-[#2f4a63]/15 dark:border-[#2f4a63]/60 grid grid-cols-2 gap-2.5">
              <Link
                href="/login"
                className="py-2.5 rounded-lg border border-[#2f4a63]/25 dark:border-[#2f4a63] text-center text-sm font-semibold text-[#131b2b] dark:text-slate-100"
              >
                Masuk
              </Link>
              <Link
                href="/login"
                className="py-2.5 rounded-lg bg-[#131b2b] dark:bg-[#cfeae0] text-center text-sm font-bold text-white dark:text-[#131b2b]"
              >
                Mulai Gratis
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Inline Promo Banner (dikontrol dari /superadmin app_settings) */}
        {promoConfig.enabled && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5">
            <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/70 bg-gradient-to-r from-blue-50 via-white to-emerald-50/70 dark:from-[#0F172A] dark:via-[#111827] dark:to-[#0B1D1B] p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" />
                      <span>Promo Aktif</span>
                    </span>
                    <div className="inline-flex p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => setPromoTab("owner")}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                          promoTab === "owner"
                            ? "bg-white dark:bg-[#111827] text-[#2563EB] shadow-xs"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <StoreIcon className="w-3 h-3" />
                        <span>Pemilik Usaha</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPromoTab("affiliate")}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                          promoTab === "affiliate"
                            ? "bg-white dark:bg-[#111827] text-emerald-600 dark:text-emerald-400 shadow-xs"
                            : "text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        <Handshake className="w-3 h-3" />
                        <span>Partner Affiliate</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                      {promoTab === "owner"
                        ? promoConfig.ownerTitle
                        : promoConfig.affiliateTitle}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {promoTab === "owner"
                        ? promoConfig.ownerDesc
                        : promoConfig.affiliateDesc}
                    </p>
                  </div>
                </div>

                <Link
                  href={promoTab === "owner" ? "/login" : "/affiliate"}
                  className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition shadow-xs shrink-0 active:scale-95 ${
                    promoTab === "owner"
                      ? "bg-[#2563EB] hover:bg-[#1D4ED8]"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  <span>
                    {promoTab === "owner"
                      ? promoConfig.ownerCta
                      : promoConfig.affiliateCta}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* 2. Centered Hero + Flat Paper Showcase */}
        <section className="pt-8 sm:pt-14 pb-16 px-4 sm:px-6 overflow-hidden bg-[#ffffff] dark:bg-[#0e0f0c]">
          <div className="max-w-5xl mx-auto text-center space-y-6 animate-stagger">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e2f6d5] dark:bg-[#163300] border border-[#054d28]/15 dark:border-[#9fe870]/30 text-xs font-bold text-[#163300] dark:text-[#9fe870]">
              <Smartphone className="w-3.5 h-3.5 text-[#054d28] dark:text-[#9fe870]" />
              <span>
                Mulai Pakai HP • Catat Penjualan Harian, Stok &amp; Rekapan Bulanan
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-[-0.035em] text-[#163300] dark:text-white leading-[1.06] max-w-4xl mx-auto">
              Satukan QR Order, Kasir POS, dan Dapur dalam{" "}
              <HeroNotation>Satu Kendali</HeroNotation>
            </h1>

            <p className="text-base sm:text-lg text-[#454745] dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Dari warung &amp; kedai UMKM hingga resto multi-cabang — cukup mulai
              pakai HP untuk catat penjualan harian, cek stok bahan otomatis,
              terima pesanan QR, dan lihat rekapan bulanan yang rapi.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/login"
                className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#163300] hover:bg-[#054d28] dark:bg-[#9fe870] dark:hover:bg-[#b5f08d] text-white dark:text-[#163300] text-sm font-bold transition inline-flex items-center justify-center gap-2"
              >
                <span>Mulai Gratis 1 Bulan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/kopi-senja"
                className="w-full sm:w-auto px-6 py-3.5 rounded-full border border-[#163300]/20 dark:border-[#9fe870]/30 bg-[#e8ebe6]/70 hover:bg-[#e2f6d5] dark:bg-[#163300]/50 dark:hover:bg-[#163300] text-[#163300] dark:text-[#e2f6d5] text-sm font-semibold transition inline-flex items-center justify-center gap-2"
              >
                <span>Lihat Demo Menu Interaktif</span>
                <ArrowRight className="w-4 h-4 text-[#054d28] dark:text-[#9fe870]" />
              </Link>
            </div>

            {/* 2 Structured Micro-Indicator Rows */}
            <div className="pt-2 flex flex-col items-center gap-2 text-xs text-[#454745] dark:text-slate-300">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e8ebe6]/70 dark:bg-[#141911] border border-[#163300]/10 dark:border-[#2a3820]">
                <CheckCircle2 className="w-4 h-4 text-[#054d28] dark:text-[#9fe870] shrink-0" />
                <span>
                  <strong className="font-mono tabular-nums text-[#163300] dark:text-white">
                    0% potongan komisi transaksi
                  </strong>{" "}
                  — seluruh omzet masuk 100% ke rekening usaha Anda
                </span>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#e8ebe6]/70 dark:bg-[#141911] border border-[#163300]/10 dark:border-[#2a3820]">
                <Zap className="w-4 h-4 text-[#054d28] dark:text-[#9fe870] shrink-0" />
                <span>
                  <strong className="font-mono tabular-nums text-[#163300] dark:text-white">
                    Gratis 1 bulan pertama (30 hari)
                  </strong>{" "}
                  — langsung aktif dari HP, tablet, atau laptop kasir
                </span>
              </div>

              {/* Affiliate shortcut pill */}
              <Link
                href="/affiliate"
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#e2f6d5] dark:bg-[#163300] border border-[#054d28]/20 dark:border-[#9fe870]/30 text-[#163300] dark:text-[#9fe870] text-xs font-bold hover:bg-[#d2f0bf] dark:hover:bg-[#054d28] transition group"
              >
                <span>Program Partner Affiliate: Komisi 30% Pembayaran Pertama</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Flat High-Contrast Dashboard Showcase */}
          <div className="max-w-5xl mx-auto mt-12">
            <div className="rounded-2xl border-2 border-[#163300]/15 dark:border-[#2a3820] overflow-hidden bg-[#ffffff] dark:bg-[#141911]">
              <HeroDashboardMockup />
            </div>
          </div>
        </section>

        {/* 3. Bento Feature Grid (Linen Mist Band) */}
        <section
          id="fitur"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#e2f6d5]/45 dark:bg-[#131a0f] border-t border-[#163300]/10 dark:border-[#2a3820]"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#163300] text-[#9fe870] text-xs font-bold uppercase tracking-wider">
                Operasional Terintegrasi
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#163300] dark:text-white">
                Fitur Lengkap Operasional Usaha Kuliner
              </h2>
              <p className="text-sm sm:text-base text-[#454745] dark:text-slate-300">
                Catat penjualan harian dari HP, cek stok bahan baku otomatis,
                terima pesanan QR, hingga lihat rekapan bulanan dalam satu tempat.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Row 1 Left */}
              <div className="rounded-2xl border border-[#163300]/12 dark:border-[#2a3820] hover:border-[#054d28] dark:hover:border-[#9fe870]/60 bg-[#ffffff] dark:bg-[#141911] p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#e2f6d5] dark:bg-[#163300] text-[#054d28] dark:text-[#9fe870] flex items-center justify-center">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#163300] dark:text-white">
                    QR Self-Order Meja
                  </h3>
                  <p className="text-sm text-[#454745] dark:text-slate-300 leading-relaxed">
                    Customer scan QR unik per meja, pilih suhu, level pedas,
                    gula, atau topping tambahan tanpa perlu antre di depan
                    kasir.
                  </p>
                </div>
                <QrMenuMockup />
              </div>

              {/* Row 1 Right */}
              <div className="rounded-2xl border border-[#163300]/12 dark:border-[#2a3820] hover:border-[#054d28] dark:hover:border-[#9fe870]/60 bg-[#ffffff] dark:bg-[#141911] p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#e2f6d5] dark:bg-[#163300] text-[#054d28] dark:text-[#9fe870] flex items-center justify-center">
                    <ReceiptText className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#163300] dark:text-white">
                    Kasir Manual POS &amp; Ojol
                  </h3>
                  <p className="text-sm text-[#454745] dark:text-slate-300 leading-relaxed">
                    Catat penjualan harian walk-in maupun GoFood, GrabFood, dan
                    ShopeeFood dengan harga khusus ojol yang otomatis
                    menyesuaikan.
                  </p>
                </div>
                <PosCashierMockup />
              </div>

              {/* Row 2 Left */}
              <div className="rounded-2xl border border-[#163300]/12 dark:border-[#2a3820] hover:border-[#054d28] dark:hover:border-[#9fe870]/60 bg-[#ffffff] dark:bg-[#141911] p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#e2f6d5] dark:bg-[#163300] text-[#054d28] dark:text-[#9fe870] flex items-center justify-center">
                    <ChefHat className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#163300] dark:text-white">
                    Layar Dapur Live &amp; Struk 58mm
                  </h3>
                  <p className="text-sm text-[#454745] dark:text-slate-300 leading-relaxed">
                    Order lunas langsung berbunyi di layar dapur secara
                    real-time. Update status dari antrean hingga siap diambil,
                    plus cetak struk thermal 58mm.
                  </p>
                </div>
                <LiveKitchenMockup />
              </div>

              {/* Row 2 Right */}
              <div className="rounded-2xl border border-[#163300]/12 dark:border-[#2a3820] hover:border-[#054d28] dark:hover:border-[#9fe870]/60 bg-[#ffffff] dark:bg-[#141911] p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-full bg-[#e2f6d5] dark:bg-[#163300] text-[#054d28] dark:text-[#9fe870] flex items-center justify-center">
                    <PackageCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#163300] dark:text-white">
                    Cek Stok Bahan &amp; Stock Opname
                  </h3>
                  <p className="text-sm text-[#454745] dark:text-slate-300 leading-relaxed">
                    Hubungkan gramasi bahan baku ke setiap menu. Setiap transaksi
                    otomatis memotong stok dan memberi peringatan saat menipis.
                  </p>
                </div>
                <RecipeStockMockup />
              </div>

              {/* Row 3 Full Width: Operational Summary with Mukaro Icons */}
              <div className="md:col-span-2 rounded-2xl border border-[#163300]/12 dark:border-[#2a3820] bg-[#163300] text-white p-6 sm:p-8 space-y-6">
                <div className="max-w-2xl space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9fe870] text-[#163300] text-[11px] font-extrabold uppercase tracking-wider">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Rekapan Operasional UMKM</span>
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-white">
                    Pencatatan Penjualan Harian, Stok &amp; Rekapan Bulanan
                  </h3>
                  <p className="text-sm text-[#e2f6d5]/90 leading-relaxed">
                    Pantau omzet harian, cek bahan yang menipis, pisahkan hasil
                    kasir &amp; ojol, serta unduh rekapan bulanan siap Google
                    Sheets &amp; PDF.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[
                    {
                      icon: Smartphone,
                      title: "Mulai Pakai HP",
                      desc: "Tanpa mesin mahal — langsung catat order dari HP atau tablet.",
                    },
                    {
                      icon: ReceiptText,
                      title: "Penjualan Harian",
                      desc: "Omzet tunai, QRIS & ojol tercatat otomatis per shift kasir.",
                    },
                    {
                      icon: PackageCheck,
                      title: "Kontrol Stok",
                      desc: "Stok bahan otomatis berkurang & beri alert saat hampir habis.",
                    },
                    {
                      icon: FileSpreadsheet,
                      title: "Rekapan Bulanan",
                      desc: "Unduh laporan 3 tab rapi siap Excel, Google Sheets & PDF.",
                    },
                  ].map((item) => {
                    const OpIcon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-xl bg-[#0e2200] border border-[#054d28] p-4 space-y-2"
                      >
                        <div className="w-9 h-9 rounded-full bg-[#9fe870]/15 text-[#9fe870] flex items-center justify-center">
                          <OpIcon className="w-4 h-4" />
                        </div>
                        <p className="text-sm font-bold text-white">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#e2f6d5]/80 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Symmetrical App Ecosystem (Paper Canvas) */}
        <section
          id="ekosistem"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#ffffff] dark:bg-[#0e0f0c] border-y border-[#e8ebe6] dark:border-[#1f2918]"
        >
          <div className="max-w-5xl mx-auto text-center space-y-10">
            <div className="max-w-2xl mx-auto space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#e2f6d5] dark:bg-[#163300] text-[#163300] dark:text-[#9fe870] text-xs font-bold uppercase tracking-wider">
                Ekosistem Terbuka
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#163300] dark:text-white">
                Terhubung dengan Ekosistem F&amp;B
              </h2>
              <p className="text-sm sm:text-base text-[#454745] dark:text-slate-300 leading-relaxed">
                Dari pembayaran QRIS Midtrans, pencatatan pesanan aplikasi ojol,
                notifikasi WhatsApp kasir, hingga printer struk thermal 58mm —
                semuanya siap bekerja bersama tanpa konfigurasi rumit.
              </p>
            </div>

            {/* Mobile (< md): Row 1 (3 items: GoFood, GrabFood, ShopeeFood) + Row 2 (4 items) */}
            <div className="md:hidden space-y-4 max-w-sm mx-auto px-1">
              <div className="flex justify-center gap-4">
                {ECOSYSTEM_ROW_1.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.name}
                      className="w-[78px] flex flex-col items-center gap-2 shrink-0"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-[#e8ebe6]/70 dark:bg-[#141911] border border-[#163300]/10 dark:border-[#2a3820] flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 max-h-7 object-contain shrink-0 text-[#054d28] dark:text-[#9fe870]" />
                      </div>
                      <span className="text-[11px] font-semibold text-[#454745] dark:text-slate-300 text-center leading-tight">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-4 gap-2.5 justify-items-center">
                {ECOSYSTEM_ROW_2.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.name}
                      className="flex flex-col items-center gap-2 shrink-0"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-[#e8ebe6]/70 dark:bg-[#141911] border border-[#163300]/10 dark:border-[#2a3820] flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 max-h-7 object-contain shrink-0 text-[#054d28] dark:text-[#9fe870]" />
                      </div>
                      <span className="text-[11px] font-semibold text-[#454745] dark:text-slate-300 text-center leading-tight">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Desktop (md+): 1 centered row */}
            <div className="hidden md:flex flex-wrap justify-center gap-6 max-w-3xl mx-auto">
              {ECOSYSTEM_ALL.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.name}
                    className="w-20 flex flex-col items-center gap-2 shrink-0"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-[#e8ebe6]/70 dark:bg-[#141911] border border-[#163300]/10 dark:border-[#2a3820] flex items-center justify-center hover:border-[#054d28] dark:hover:border-[#9fe870] transition shrink-0">
                      <Icon className="w-7 h-7 max-h-9 object-contain shrink-0 text-[#054d28] dark:text-[#9fe870]" />
                    </div>
                    <span className="text-xs font-semibold text-[#454745] dark:text-slate-300 text-center leading-tight">
                      {item.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. 3 Langkah Mudah */}
        <section
          id="cara-kerja"
          ref={stepsSectionRef}
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 overflow-x-clip bg-[#e2f6d5]/35 dark:bg-[#131a0f]"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#163300] text-[#9fe870] text-xs font-bold uppercase tracking-wider">
                Alur Cepat
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#163300] dark:text-white">
                Mulai Operasional dalam 3 Langkah
              </h2>
            </div>

            <div ref={stepsViewportRef} className="lg:overflow-hidden">
              <div
                ref={stepsTrackRef}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 motion-safe:lg:flex motion-safe:lg:flex-nowrap motion-safe:lg:w-max motion-safe:lg:gap-8"
              >
                {[
                  {
                    step: "01",
                    title: "Input Menu & Varian",
                    desc: "Upload foto menu dari HP, atur harga reguler & ojol, serta tambahkan pilihan varian suhu, level pedas, atau add-on.",
                    mockup: <StepInputMenuMini />,
                  },
                  {
                    step: "02",
                    title: "Cetak QR Meja",
                    desc: "Generate QR Code otomatis untuk setiap nomor meja atau counter kasir dalam format PNG siap cetak.",
                    mockup: <StepPrintQrMini />,
                  },
                  {
                    step: "03",
                    title: "Catat Order & Pantau Omzet",
                    desc: "Pelanggan scan QR atau kasir input langsung. Stok terpotong otomatis, penjualan harian & rekapan bulanan tersusun rapi.",
                    mockup: <StepMonitorSalesMini />,
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-[#163300]/12 dark:border-[#2a3820] bg-[#ffffff] dark:bg-[#141911] p-6 flex flex-col justify-between gap-5 motion-safe:lg:w-[460px] motion-safe:lg:shrink-0"
                  >
                  <div className="space-y-2">
                    <span className="inline-block font-mono tabular-nums text-xs font-bold text-[#163300] dark:text-[#9fe870] bg-[#e2f6d5] dark:bg-[#163300] px-3 py-1 rounded-full">
                      Langkah {item.step}
                    </span>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-[#163300] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#454745] dark:text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  {item.mockup}
                </div>
              ))}
              </div>
            </div>
          </div>
        </section>

        {/* 6. Bold & Contrasting 3-Tier Pricing Section (Forest Ink) */}
        <section
          id="harga"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#163300] text-white"
        >
          <div className="max-w-6xl mx-auto space-y-14">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#9fe870] text-[#163300] text-xs font-extrabold uppercase tracking-wider">
                Harga Transparan
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white">
                Pilih Paket Sesuai Skala Bisnis
              </h2>
              <p className="text-sm sm:text-base text-[#e2f6d5]">
                Mulai gratis 1 bulan pertama (30 hari) tanpa kartu kredit. 0% komisi per
                transaksi.
              </p>

              {/* Billing Toggle Pill */}
              <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-full bg-[#0e2200] border border-[#054d28] gap-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-[#9fe870] text-[#163300]"
                      : "text-[#e2f6d5]/80 hover:text-white"
                  }`}
                >
                  Bulanan
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("semiannual")}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === "semiannual"
                      ? "bg-[#9fe870] text-[#163300]"
                      : "text-[#e2f6d5]/80 hover:text-white"
                  }`}
                >
                  <span>6 Bulan</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#ffffff]/15 text-current text-[10px] font-mono font-bold">
                    Hemat 15%
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === "yearly"
                      ? "bg-[#9fe870] text-[#163300]"
                      : "text-[#e2f6d5]/80 hover:text-white"
                  }`}
                >
                  <span>Tahunan</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#ffffff]/15 text-current text-[10px] font-mono font-bold">
                    Hemat 30%
                  </span>
                </button>
              </div>
              <p className="text-xs text-[#e2f6d5]/80 font-medium">{billingNote}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch pt-2">
              {/* Starter (Decoy) */}
              <div className="rounded-2xl border border-[#2c4d14] bg-[#0e2200] p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="lg:min-h-[76px]">
                    <h3 className="text-lg font-bold text-white">Starter / Basic</h3>
                    <p className="text-xs text-[#e2f6d5]/75 mt-1 leading-relaxed">
                      Pintu masuk ringan untuk katalog digital, order Dine-in/Take Away, dan operasional inti.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-3xl xl:text-4xl font-extrabold font-mono tabular-nums tracking-[-0.03em] text-white whitespace-nowrap">
                        {pricing.starter}
                      </span>
                      <span className="text-xs text-[#e2f6d5]/75 whitespace-nowrap shrink-0">/bln</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-[#e2f6d5]/90 font-medium min-h-[16px]">
                        {billingCycle !== "monthly"
                          ? billedNote.starter
                          : "Paket bulanan fleksibel"}
                      </span>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-mono tabular-nums text-[#e2f6d5]/55 line-through">
                          {originalPricing.starter}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#9fe870]/15 border border-[#9fe870]/30 text-[#9fe870] text-[10px] font-bold">
                          {savingsBadge.starter}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-2.5 pt-2 text-sm text-[#e2f6d5]/90">
                    {[
                      "1 Outlet aktif & pengelolaan toko inti",
                      "Katalog & menu digital responsif",
                      "Alur order simpel (Dine-in & Take Away)",
                      "Kasir POS & cetak struk thermal 58mm",
                      "QRIS Statis & tunai (0% komisi transaksi)",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#9fe870] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-3 rounded-full border border-[#9fe870]/35 hover:border-[#9fe870] bg-transparent text-center text-sm font-semibold text-white transition"
                >
                  Pilih Starter
                </Link>
              </div>

              {/* Pro (Main Highlighted Card) */}
              <div className="rounded-2xl border-2 border-[#9fe870] bg-[#054d28] p-7 md:-translate-y-3 flex flex-col justify-between gap-6 relative">
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#9fe870] text-[#163300] text-[11px] font-extrabold tracking-wider uppercase whitespace-nowrap">
                  PALING WORTH IT
                </span>
                <div className="space-y-4">
                  <div className="lg:min-h-[76px]">
                    <h3 className="text-lg font-bold text-white">Pro / Growth</h3>
                    <p className="text-xs text-[#e2f6d5] mt-1 leading-relaxed">
                      Pilihan utama paling pas untuk pencatatan penjualan harian, stok, dan rekapan bulanan UMKM.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-3xl xl:text-4xl font-extrabold font-mono tabular-nums tracking-[-0.03em] text-white whitespace-nowrap">
                        {pricing.pro}
                      </span>
                      <span className="text-xs text-[#e2f6d5] whitespace-nowrap shrink-0">/bln</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-[#e2f6d5] font-medium min-h-[16px]">
                        {billingCycle !== "monthly"
                          ? billedNote.pro
                          : "Paket bulanan fleksibel"}
                      </span>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-mono tabular-nums text-[#e2f6d5]/70 line-through">
                          {originalPricing.pro}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#9fe870] text-[#163300] text-[10px] font-extrabold">
                          {savingsBadge.pro}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-2.5 pt-2 text-sm text-white">
                    {[
                      "Semua fitur Starter + Meja QR Unlimited",
                      "Poster promo carousel di menu customer",
                      "Floating promo modal & voucher diskon",
                      "Akses tim & login Karyawan (Multi-Role)",
                      "Stok resep, opname & QRIS otomatis Midtrans",
                      "Rekap penjualan & Export Excel (3 Tab) / PDF",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#9fe870] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-3.5 rounded-full bg-[#9fe870] hover:bg-[#b5f08d] text-center text-sm font-extrabold text-[#163300] transition"
                >
                  Mulai Gratis 1 Bulan
                </Link>
              </div>

              {/* Enterprise (Anchor) */}
              <div className="rounded-2xl border border-[#2c4d14] bg-[#0e2200] p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="lg:min-h-[76px]">
                    <h3 className="text-lg font-bold text-white">Enterprise</h3>
                    <p className="text-xs text-[#e2f6d5]/75 mt-1 leading-relaxed">
                      Solusi multi-cabang &amp; pengelola food court dengan seluruh fitur Pro.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-3xl xl:text-4xl font-extrabold font-mono tabular-nums tracking-[-0.03em] text-white whitespace-nowrap">
                        {pricing.enterprise}
                      </span>
                      <span className="text-xs text-[#e2f6d5]/75 whitespace-nowrap shrink-0">/bln</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-[#e2f6d5]/90 font-medium min-h-[16px]">
                        {billingCycle !== "monthly"
                          ? billedNote.enterprise
                          : "Paket bulanan fleksibel"}
                      </span>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-mono tabular-nums text-[#e2f6d5]/55 line-through">
                          {originalPricing.enterprise}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#9fe870]/15 border border-[#9fe870]/30 text-[#9fe870] text-[10px] font-bold">
                          {savingsBadge.enterprise}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#054d28]/70 border border-[#9fe870]/25 px-3.5 py-2.5 text-xs leading-relaxed text-[#e2f6d5]">
                    Cabang tambahan di atas 3 outlet hanya{" "}
                    <strong className="font-mono text-white">+Rp 75.000</strong>{" "}
                    <span className="text-[#9fe870]">/ outlet / bulan</span>.
                  </div>
                  <ul className="space-y-2.5 pt-1 text-sm text-[#e2f6d5]/90">
                    {[
                      "Semua fitur Pro untuk hingga 3 Outlet / Tenant aktif",
                      "Laporan konsolidasi lintas cabang",
                      "Akses multi-role Owner & banyak Karyawan",
                      "Export rekap Google Sheets (3 Tab) / PDF",
                      "Pendampingan onboarding prioritas",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-[#9fe870] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-3 rounded-full border border-[#9fe870]/35 hover:border-[#9fe870] bg-transparent text-center text-sm font-semibold text-white transition"
                >
                  Pilih Enterprise
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6B. Affiliate Program Section (Linen Mist Highlight Card) */}
        <section
          id="affiliate-info"
          className="scroll-mt-20 py-16 sm:py-20 px-4 sm:px-6 bg-[#ffffff] dark:bg-[#0e0f0c]"
        >
          <div className="max-w-6xl mx-auto rounded-3xl border border-[#163300]/15 dark:border-[#2a3820] bg-[#e2f6d5]/65 dark:bg-[#141911] p-7 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#163300] text-[#9fe870] text-[11px] font-bold">
                  <Handshake className="w-3.5 h-3.5" />
                  <span>Program Partner Affiliate Mukaro</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#163300] dark:text-white">
                  Rekomendasikan Outlet Baru, Dapatkan Komisi 30% Transaksi Pertama
                </h2>
                <p className="text-sm text-[#454745] dark:text-slate-300 leading-relaxed">
                  Bagikan link referral Anda ke pemilik kedai, warung, resto, atau
                  pengelola food court. Mereka mendapat{" "}
                  <strong className="text-[#163300] dark:text-white">
                    gratis coba 1 bulan pertama (30 hari penuh)
                  </strong>
                  , dan Anda menerima komisi{" "}
                  <strong className="text-[#163300] dark:text-white">
                    30% khusus pada pembayaran pertama setelah masa trial
                  </strong>{" "}
                  (sekali di awal, tanpa komisi berulang di bulan berikutnya), dengan batas maksimum{" "}
                  <strong className="text-[#163300] dark:text-white">
                    Rp 100.000
                  </strong>{" "}
                  untuk paket 6 Bulan dan{" "}
                  <strong className="text-[#163300] dark:text-white">
                    Rp 200.000
                  </strong>{" "}
                  untuk paket Tahunan.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end justify-center">
                <div className="grid grid-cols-3 gap-2.5 w-full">
                  <div className="rounded-xl bg-[#ffffff] dark:bg-[#0e0f0c] border border-[#163300]/12 dark:border-[#2a3820] p-3 text-center">
                    <p className="text-[10px] font-semibold text-[#454745] dark:text-slate-400">
                      Komisi Awal
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#163300] dark:text-[#9fe870]">
                      30%
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#ffffff] dark:bg-[#0e0f0c] border border-[#163300]/12 dark:border-[#2a3820] p-3 text-center">
                    <p className="text-[10px] font-semibold text-[#454745] dark:text-slate-400">
                      Cap 6 Bulan
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#163300] dark:text-[#9fe870]">
                      100rb
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#ffffff] dark:bg-[#0e0f0c] border border-[#163300]/12 dark:border-[#2a3820] p-3 text-center">
                    <p className="text-[10px] font-semibold text-[#454745] dark:text-slate-400">
                      Cap Tahunan
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#163300] dark:text-[#9fe870]">
                      200rb
                    </p>
                  </div>
                </div>
                <Link
                  href="/affiliate"
                  className="w-full py-3 px-5 rounded-full bg-[#163300] hover:bg-[#054d28] dark:bg-[#9fe870] dark:hover:bg-[#b5f08d] text-white dark:text-[#163300] text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                >
                  <span>Gabung Program Affiliate Gratis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ 2 Independent Columns (Fog Surface) */}
        <section
          id="faq"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#e8ebe6]/50 dark:bg-[#141911] border-t border-[#e8ebe6] dark:border-[#2a3820]"
        >
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#e2f6d5] dark:bg-[#163300] text-[#163300] dark:text-[#9fe870] text-xs font-bold uppercase tracking-wider">
                Bantuan
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#163300] dark:text-white">
                Pertanyaan yang Sering Diajukan
              </h2>
            </div>

            <div className="md:min-h-[430px] flex flex-col justify-start">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <div className="flex flex-col gap-4">
                  {leftFaqs.map((item, idx) => renderFaqCard(item, idx))}
                </div>
                <div className="flex flex-col gap-4">
                  {rightFaqs.map((item, idx) => renderFaqCard(item, idx + 4))}
                </div>
              </div>
            </div>

            <div className="text-center pt-2">
              <a
                href={ADMIN_WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#163300] hover:bg-[#054d28] dark:bg-[#9fe870] dark:hover:bg-[#b5f08d] text-white dark:text-[#163300] text-sm font-bold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Masih ada pertanyaan? Chat Admin Mukaro</span>
              </a>
            </div>
          </div>
        </section>

        {/* 8. Forest Ink CTA Banner */}
        <section className="py-16 px-4 sm:px-6 bg-[#ffffff] dark:bg-[#0e0f0c]">
          <div className="max-w-6xl mx-auto rounded-3xl bg-[#163300] text-white p-10 md:p-14 text-center space-y-5 border border-[#054d28]">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] max-w-2xl mx-auto">
              Siap Otomatiskan Pemesanan di Usaha Kuliner Anda?
            </h2>
            <p className="text-sm sm:text-base text-[#e2f6d5] max-w-xl mx-auto">
              Daftarkan usaha Anda sekarang, catat penjualan &amp; cetak QR dalam hitungan
              menit, dan nikmati uji coba gratis 1 bulan pertama.
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#9fe870] text-[#163300] hover:bg-[#b5f08d] text-sm font-extrabold transition"
              >
                <span>Buat Akun Gratis Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer 4 Kolom (Forest Ink) */}
      <footer className="bg-[#163300] text-white border-t border-[#054d28] pt-14 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 pb-12">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <MukaroLogo size="sm" showDomain textClassName="text-white" />
            <p className="text-xs text-[#e2f6d5]/80 leading-relaxed">
              Platform QR Self-Order &amp; Kasir POS modern untuk warung, kedai
              kopi, resto, food court, hingga UMKM kuliner di Indonesia.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-white">Produk</p>
            <ul className="space-y-2 text-xs text-[#e2f6d5]/80">
              <li>
                <a href="#fitur" className="hover:text-[#9fe870]">
                  QR Self-Order
                </a>
              </li>
              <li>
                <a href="#fitur" className="hover:text-[#9fe870]">
                  Kasir POS &amp; Ojol
                </a>
              </li>
              <li>
                <a href="#harga" className="hover:text-[#9fe870]">
                  Harga Paket
                </a>
              </li>
              <li>
                <Link href="/kopi-senja" className="hover:text-[#9fe870]">
                  Demo Outlet
                </Link>
              </li>
              <li>
                <Link
                  href="/affiliate"
                  className="text-[#9fe870] font-semibold hover:underline"
                >
                  Program Affiliate
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-white">Bantuan</p>
            <ul className="space-y-2 text-xs text-[#e2f6d5]/80">
              <li>
                <a href="#cara-kerja" className="hover:text-[#9fe870]">
                  Cara Kerja
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#9fe870]">
                  FAQ
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#9fe870]">
                  Masuk Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-white">Legal</p>
            <ul className="space-y-2 text-xs text-[#e2f6d5]/80">
              <li>
                <span>Syarat &amp; Ketentuan</span>
              </li>
              <li>
                <span>Kebijakan Privasi</span>
              </li>
              <li>
                <span>Keamanan Pembayaran</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Giant Watermark */}
        <div
          className="select-none pointer-events-none text-center overflow-hidden leading-none pt-2"
          aria-hidden="true"
        >
          <span className="block text-[20vw] sm:text-[160px] lg:text-[210px] font-black tracking-[-0.05em] text-[#054d28]/70 -mb-[0.18em]">
            Mukaro
          </span>
        </div>
      </footer>

      {/* Scroll to Top Shortcut (rendered via portal to document.body) */}
      <ScrollToTopButton
        threshold={80}
        hiddenWhenModalOpen={mobileMenuOpen}
        positionClassName="bottom-[72px] right-5"
      />

      {/* Floating WhatsApp CTA (rendered via portal to document.body so it stays viewport-fixed) */}
      {isClient &&
        createPortal(
          <a
            href={ADMIN_WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat Admin Mukaro via WhatsApp"
            className={`fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs sm:text-sm font-bold shadow-lg transition-all duration-200 hover:scale-[1.03] active:scale-95 ${
              showFloatingActions && !mobileMenuOpen
                ? "opacity-100 translate-y-0 pointer-events-auto"
                : "opacity-0 translate-y-2 pointer-events-none"
            }`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Chat Admin</span>
          </a>,
          document.body
        )}
    </div>
  );
}
