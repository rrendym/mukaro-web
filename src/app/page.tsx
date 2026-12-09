"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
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
} from "lucide-react";
import { MukaroLogo } from "@/components/MukaroLogo";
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
  StepPrintQrMini,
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
    a: "Ya, setiap outlet baru otomatis mendapatkan masa uji coba gratis penuh selama 14 hari tanpa perlu kartu kredit.",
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
        ? 99000
        : billingCycle === "semiannual"
          ? 84000
          : 69000,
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
        ? 99000
        : billingCycle === "semiannual"
          ? 504000
          : 828000,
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
        ? 149000
        : billingCycle === "semiannual"
          ? 99000 * 6
          : 99000 * 12,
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
        ? "Total paket Rp 504.000/6bln"
        : "Total paket Rp 828.000/tahun",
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
    <div className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#cfeae0_0%,#edf7f3_28%,#ffffff_62%,#ffffff_100%)] dark:bg-none dark:bg-[#131b2b] text-[#131b2b] dark:text-slate-100 flex flex-col">
      {/* 1. Minimalist Sticky Navbar */}
      <header
        ref={headerRef}
        className="animate-nav-enter sticky top-0 z-40 bg-white/90 dark:bg-[#131b2b]/90 backdrop-blur-md border-b border-[#2f4a63]/15 dark:border-[#2f4a63]/60"
      >
        {/* Desktop (lg+): 3-column grid for balanced alignment */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 hidden lg:grid lg:grid-cols-[1fr_auto_1fr] items-center gap-4">
          {/* Left: Official Mukaro Logo */}
          <Link href="/" className="justify-self-start shrink-0">
            <MukaroLogo size="sm" />
          </Link>

          {/* Center: Nav links */}
          <nav className="justify-self-center flex items-center gap-6 text-sm font-medium text-[#2f4a63] dark:text-slate-300 whitespace-nowrap">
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
                className={`transition active:scale-95 whitespace-nowrap ${
                  activeSection === item.href
                    ? "text-[#131b2b] dark:text-[#cfeae0] font-bold"
                    : "hover:text-[#131b2b] dark:hover:text-white"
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
              className="px-4 py-2 rounded-lg text-sm font-semibold text-[#131b2b] dark:text-slate-100 hover:bg-[#cfeae0]/40 dark:hover:bg-[#2f4a63]/40 transition whitespace-nowrap"
            >
              Masuk
            </Link>
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-[#131b2b] hover:bg-[#2f4a63] dark:bg-[#cfeae0] dark:hover:bg-white text-white dark:text-[#131b2b] text-sm font-bold transition shadow-xs whitespace-nowrap"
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
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-xs font-semibold text-[#131b2b] dark:text-slate-100 hover:bg-[#cfeae0]/40 transition"
            >
              Masuk
            </Link>
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-1.5 rounded-lg bg-[#131b2b] dark:bg-[#cfeae0] text-white dark:text-[#131b2b] text-xs font-bold transition"
            >
              Mulai Gratis
            </Link>
            <Link
              href="/affiliate"
              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#cfeae0]/70 dark:bg-[#2f4a63]/60 border border-[#5b91a3]/40 text-[#131b2b] dark:text-[#cfeae0] text-[11px] font-bold transition"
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

        {/* 2. Centered Hero + Soft Seafoam/Teal Glow UI Showcase */}
        <section className="pt-8 sm:pt-12 pb-16 px-4 sm:px-6 overflow-hidden">
          <div className="max-w-5xl mx-auto text-center space-y-6 animate-stagger">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#1e293b] border border-[#5b91a3]/30 dark:border-[#2f4a63] text-xs font-semibold text-[#2f4a63] dark:text-[#cfeae0] shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#5b91a3]" />
              <span>
                Satu Sistem QR Self-Order, Kasir POS &amp; Dapur Multi-Outlet
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-[#131b2b] dark:text-white leading-[1.08] max-w-4xl mx-auto">
              Satukan QR Order, Kasir POS, dan Dapur dalam Satu Kendali
            </h1>

            <p className="text-base sm:text-lg text-[#2f4a63] dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Dari kedai kopi, resto keluarga, hingga jaringan food court
              multi-cabang — pelanggan pesan mandiri lewat QR meja, kasir
              memproses pembayaran tanpa antre, dan dapur langsung menerima
              tiket pesanan sambil memotong stok bahan baku otomatis.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                href="/login"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#131b2b] hover:bg-[#2f4a63] dark:bg-[#cfeae0] dark:hover:bg-white text-white dark:text-[#131b2b] text-sm font-bold transition inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Mulai Gratis 14 Hari</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/kopi-senja"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-[#2f4a63]/25 dark:border-[#2f4a63] bg-white hover:bg-[#cfeae0]/30 dark:bg-[#1e293b] dark:hover:bg-[#2f4a63]/50 text-[#131b2b] dark:text-slate-100 text-sm font-semibold transition inline-flex items-center justify-center gap-2"
              >
                <span>Lihat Demo Menu Interaktif</span>
                <ArrowRight className="w-4 h-4 text-[#5b91a3]" />
              </Link>
            </div>

            {/* 2 Structured Micro-Indicator Rows */}
            <div className="pt-2 flex flex-col items-center gap-2 text-xs text-[#2f4a63] dark:text-slate-300">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#1e293b] border border-[#5b91a3]/25 dark:border-[#2f4a63]">
                <CheckCircle2 className="w-4 h-4 text-[#5b91a3] shrink-0" />
                <span>
                  <strong className="font-mono tabular-nums text-[#131b2b] dark:text-white">
                    0% potongan komisi transaksi
                  </strong>{" "}
                  — seluruh omzet masuk 100% ke rekening usaha Anda
                </span>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#1e293b] border border-[#5b91a3]/25 dark:border-[#2f4a63]">
                <Zap className="w-4 h-4 text-[#5b91a3] shrink-0" />
                <span>
                  <strong className="font-mono tabular-nums text-[#131b2b] dark:text-white">
                    Siap jalan dalam 5 menit
                  </strong>{" "}
                  — langsung aktif dari HP, tablet, atau laptop kasir
                </span>
              </div>

              {/* Affiliate shortcut pill */}
              <Link
                href="/affiliate"
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#cfeae0]/70 dark:bg-[#2f4a63]/60 border border-[#5b91a3]/40 text-[#131b2b] dark:text-[#cfeae0] text-xs font-semibold hover:bg-[#cfeae0] dark:hover:bg-[#2f4a63] transition group"
              >
                <span>Program Partner Affiliate: Komisi 30% Transaksi Pertama</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Operational 3-in-1 Device & Workflow Showcase */}
          <div className="max-w-5xl mx-auto mt-12 relative">
            <div
              className="absolute -inset-x-6 -bottom-8 top-10 bg-[#5b91a3]/25 blur-3xl rounded-full pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative z-10 rounded-2xl border-2 border-[#2f4a63]/15 dark:border-[#2f4a63] shadow-xl shadow-[#131b2b]/5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#131b2b]/5 dark:ring-white/10 overflow-hidden bg-white dark:bg-[#090E1A]">
              <div className="px-4 py-2.5 bg-[#131b2b] text-white border-b border-[#2f4a63]/60 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#cfeae0]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#cfeae0]" />
                    01 QR Meja Pelanggan
                  </span>
                  <span className="text-[#5b91a3]">&rarr;</span>
                  <span className="inline-flex items-center gap-1.5">
                    02 Kasir POS &amp; QRIS
                  </span>
                  <span className="text-[#5b91a3]">&rarr;</span>
                  <span className="inline-flex items-center gap-1.5">
                    03 Layar Dapur Live
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#cfeae0]/80 hidden sm:inline">
                  Sinkronisasi Real-Time • Multi-Outlet
                </span>
              </div>
              <HeroDashboardMockup />
            </div>
          </div>
        </section>

        {/* 3. Bento Feature Grid */}
        <section
          id="fitur"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 border-t border-[#2f4a63]/10 dark:border-[#2f4a63]/50"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5b91a3] dark:text-[#cfeae0]">
                Operasional Terintegrasi
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#131b2b] dark:text-white">
                Fitur Lengkap Operasional Usaha Kuliner
              </h2>
              <p className="text-sm sm:text-base text-[#2f4a63] dark:text-slate-300">
                Semua kebutuhan pemesanan mandiri, kasir POS, dapur, hingga
                pengelolaan cabang dan staf dalam satu sistem yang bersih.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Row 1 Left */}
              <div className="rounded-2xl border-2 border-[#2f4a63]/15 dark:border-[#2f4a63] hover:border-[#5b91a3] dark:hover:border-[#5b91a3] bg-white dark:bg-[#0F172A] shadow-xl shadow-[#131b2b]/5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#131b2b]/5 dark:ring-white/10 p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#131b2b] dark:text-slate-100">
                    QR Self-Order Meja
                  </h3>
                  <p className="text-sm text-[#2f4a63] dark:text-slate-400 leading-relaxed">
                    Customer scan QR unik per meja, pilih suhu, level pedas,
                    gula, atau topping tambahan tanpa perlu antre di depan
                    kasir.
                  </p>
                </div>
                <QrMenuMockup />
              </div>

              {/* Row 1 Right */}
              <div className="rounded-2xl border-2 border-[#2f4a63]/15 dark:border-[#2f4a63] hover:border-[#5b91a3] dark:hover:border-[#5b91a3] bg-white dark:bg-[#0F172A] shadow-xl shadow-[#131b2b]/5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#131b2b]/5 dark:ring-white/10 p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#131b2b] dark:text-slate-100">
                    Kasir Manual POS &amp; Ojol
                  </h3>
                  <p className="text-sm text-[#2f4a63] dark:text-slate-400 leading-relaxed">
                    Catat pesanan walk-in maupun GoFood, GrabFood, dan
                    ShopeeFood dengan harga khusus ojol yang otomatis
                    menyesuaikan.
                  </p>
                </div>
                <PosCashierMockup />
              </div>

              {/* Row 2 Left */}
              <div className="rounded-2xl border-2 border-[#2f4a63]/15 dark:border-[#2f4a63] hover:border-[#5b91a3] dark:hover:border-[#5b91a3] bg-white dark:bg-[#0F172A] shadow-xl shadow-[#131b2b]/5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#131b2b]/5 dark:ring-white/10 p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#131b2b] dark:text-slate-100">
                    Layar Dapur Live &amp; Struk 58mm
                  </h3>
                  <p className="text-sm text-[#2f4a63] dark:text-slate-400 leading-relaxed">
                    Order lunas langsung berbunyi di layar dapur secara
                    real-time. Update status dari antrean hingga siap diambil,
                    plus cetak struk thermal 58mm.
                  </p>
                </div>
                <LiveKitchenMockup />
              </div>

              {/* Row 2 Right */}
              <div className="rounded-2xl border-2 border-[#2f4a63]/15 dark:border-[#2f4a63] hover:border-[#5b91a3] dark:hover:border-[#5b91a3] bg-white dark:bg-[#0F172A] shadow-xl shadow-[#131b2b]/5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#131b2b]/5 dark:ring-white/10 p-6 space-y-5 flex flex-col justify-between transition-colors duration-200">
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-[#131b2b] dark:text-slate-100">
                    Stok Resep &amp; Stock Opname
                  </h3>
                  <p className="text-sm text-[#2f4a63] dark:text-slate-400 leading-relaxed">
                    Hubungkan gramasi bahan baku ke setiap menu. Setiap transaksi
                    otomatis memotong stok dan memberi peringatan saat menipis.
                  </p>
                </div>
                <RecipeStockMockup />
              </div>

              {/* Row 3 Full Width: Multi-Outlet, Staf & Operational Atmosphere */}
              <div className="md:col-span-2 rounded-2xl border-2 border-[#2f4a63]/15 dark:border-[#2f4a63] hover:border-[#5b91a3] dark:hover:border-[#5b91a3] bg-white dark:bg-[#0F172A] shadow-xl shadow-[#131b2b]/5 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] ring-1 ring-inset ring-[#131b2b]/5 dark:ring-white/10 p-6 transition-colors duration-200">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#cfeae0]/70 dark:bg-[#2f4a63] text-[#131b2b] dark:text-[#cfeae0] text-[10px] font-bold uppercase tracking-wider">
                        Multi-Outlet &amp; Multi-Role
                      </span>
                      <h3 className="text-xl font-extrabold tracking-[-0.02em] text-[#131b2b] dark:text-slate-100">
                        Kelola Banyak Cabang, Peran Staf &amp; Rekap Penjualan dalam Satu Akun
                      </h3>
                      <p className="text-sm text-[#2f4a63] dark:text-slate-400 leading-relaxed">
                        Atur akses terpisah untuk Owner dan Karyawan di setiap
                        cabang, pantau omzet per outlet secara real-time, serta
                        unduh laporan siap Google Sheets &amp; PDF.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        {
                          branch: "Pusat Kemang",
                          role: "Owner + 3 Kasir",
                          status: "Buka • Online",
                        },
                        {
                          branch: "Bistro Bandung",
                          role: "2 Kasir + Dapur",
                          status: "Buka • Online",
                        },
                        {
                          branch: "Food Court Senja",
                          role: "Multi-Tenant",
                          status: "Rekap Otomatis",
                        },
                      ].map((item) => (
                        <div
                          key={item.branch}
                          className="rounded-xl border border-[#2f4a63]/15 dark:border-[#2f4a63] bg-[#F8FAFC] dark:bg-[#131b2b] p-3 space-y-1"
                        >
                          <p className="text-xs font-bold text-[#131b2b] dark:text-white truncate">
                            {item.branch}
                          </p>
                          <p className="text-[11px] text-[#2f4a63] dark:text-slate-300">
                            {item.role}
                          </p>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-[#cfeae0] dark:bg-[#2f4a63] text-[#131b2b] dark:text-[#cfeae0] text-[10px] font-bold">
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[210px] border border-[#2f4a63]/20">
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{
                        backgroundImage:
                          "url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80')",
                      }}
                      aria-hidden="true"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#131b2b]/90 via-[#131b2b]/45 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 h-full min-h-[210px] p-4 flex flex-col justify-end">
                      <span className="inline-block w-fit px-2.5 py-0.5 rounded-full bg-[#cfeae0] text-[#131b2b] text-[10px] font-bold mb-1.5">
                        Siap Single &amp; Multi-Outlet
                      </span>
                      <p className="text-sm font-bold text-white leading-snug">
                        Operasional kasir, dapur, dan stok tetap terkontrol dari mana saja.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Symmetrical App Ecosystem (Mobile 3+4 Grid, Desktop 1 Centered Row) */}
        <section
          id="ekosistem"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#F8FAFC] dark:bg-[#0f1624] border-y border-[#2f4a63]/10 dark:border-[#2f4a63]/50"
        >
          <div className="max-w-5xl mx-auto text-center space-y-10">
            <div className="max-w-2xl mx-auto space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5b91a3] dark:text-[#cfeae0]">
                Ekosistem Terbuka
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#131b2b] dark:text-slate-100">
                Terhubung dengan Ekosistem F&amp;B
              </h2>
              <p className="text-sm sm:text-base text-[#2f4a63] dark:text-slate-400 leading-relaxed">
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
                      <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#131b2b] border border-[#2f4a63]/15 dark:border-[#2f4a63] shadow-xs flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 max-h-7 object-contain shrink-0 text-[#2f4a63] dark:text-[#cfeae0]" />
                      </div>
                      <span className="text-[11px] font-semibold text-[#2f4a63] dark:text-slate-400 text-center leading-tight">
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
                      <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#131b2b] border border-[#2f4a63]/15 dark:border-[#2f4a63] shadow-xs flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 max-h-7 object-contain shrink-0 text-[#2f4a63] dark:text-[#cfeae0]" />
                      </div>
                      <span className="text-[11px] font-semibold text-[#2f4a63] dark:text-slate-400 text-center leading-tight">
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
                    <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#131b2b] border border-[#2f4a63]/15 dark:border-[#2f4a63] shadow-xs flex items-center justify-center hover:border-[#5b91a3] transition shrink-0">
                      <Icon className="w-7 h-7 max-h-9 object-contain shrink-0 text-[#2f4a63] dark:text-[#cfeae0]" />
                    </div>
                    <span className="text-xs font-semibold text-[#2f4a63] dark:text-slate-400 text-center leading-tight">
                      {item.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Alur Kerja Operasional (3 Langkah Nyata) */}
        <section id="cara-kerja" className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#5b91a3] dark:text-[#cfeae0]">
                Alur Operasional Nyata
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#131b2b] dark:text-slate-100">
                Dari Meja Pelanggan hingga Layar Dapur dalam 3 Langkah
              </h2>
              <p className="text-sm sm:text-base text-[#2f4a63] dark:text-slate-400">
                Setiap pesanan mengalir otomatis tanpa perlu salin manual antar
                perangkat.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Pelanggan Scan & Order",
                  desc: "Pelanggan scan QR di meja, pilih menu & varian, lalu konfirmasi pembayaran QRIS atau tunai langsung dari HP.",
                  mockup: <StepPrintQrMini />,
                },
                {
                  step: "02",
                  title: "Kasir POS Terima & Proses",
                  desc: "Order masuk otomatis ke layar kasir POS lengkap dengan nomor meja, tipe pesanan, maupun input pesanan Ojol.",
                  mockup: <PosCashierMockup />,
                },
                {
                  step: "03",
                  title: "Layar Dapur Mulai Masak",
                  desc: "Notifikasi berbunyi real-time di layar dapur, tim langsung menyiapkan pesanan, stok bahan baku terpotong otomatis.",
                  mockup: <LiveKitchenMockup />,
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#2f4a63]/15 dark:border-[#2f4a63] bg-white dark:bg-[#131b2b] p-6 flex flex-col justify-between gap-5 shadow-sm"
                >
                  <div className="space-y-2">
                    <span className="inline-block font-mono tabular-nums text-xs font-bold text-[#131b2b] dark:text-[#cfeae0] bg-[#cfeae0] dark:bg-[#2f4a63] px-2.5 py-1 rounded-md">
                      Langkah {item.step}
                    </span>
                    <h3 className="text-lg font-bold tracking-[-0.02em] text-[#131b2b] dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#2f4a63] dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  {item.mockup}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Bold & Contrasting 3-Tier Pricing Section */}
        <section
          id="harga"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#131b2b] text-white relative overflow-hidden"
        >
          <div
            className="absolute inset-x-0 top-0 h-80 bg-[#5b91a3]/20 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="max-w-6xl mx-auto space-y-14 relative z-10">
            <div className="text-center max-w-2xl mx-auto space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#cfeae0]">
                Harga Transparan
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-white">
                Pilih Paket Sesuai Skala Bisnis
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Mulai gratis 14 hari tanpa kartu kredit. 0% komisi per
                transaksi.
              </p>

              {/* Billing Toggle */}
              <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-xl bg-[#0d131f] border border-[#2f4a63] gap-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-[#5b91a3] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Bulanan
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("semiannual")}
                  className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === "semiannual"
                      ? "bg-[#5b91a3] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span>6 Bulan</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#cfeae0]/15 text-[#cfeae0] text-[10px] font-mono font-bold">
                    Hemat 15%
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`px-3.5 sm:px-4 py-2 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                    billingCycle === "yearly"
                      ? "bg-[#5b91a3] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  <span>Tahunan</span>
                  <span className="px-1.5 py-0.5 rounded bg-[#cfeae0]/20 text-[#cfeae0] text-[10px] font-mono font-bold">
                    Hemat 30%
                  </span>
                </button>
              </div>
              <p className="text-xs text-[#cfeae0]/80 font-medium">{billingNote}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch pt-2">
              {/* Starter */}
              <div className="rounded-2xl border-2 border-slate-800 bg-slate-900/90 p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="lg:min-h-[76px]">
                    <h3 className="text-lg font-bold text-white">Starter / Basic</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Pintu masuk ringan untuk katalog digital, order Dine-in/Take Away, dan operasional inti.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-3xl xl:text-4xl font-extrabold font-mono tabular-nums tracking-[-0.03em] text-white whitespace-nowrap">
                        {pricing.starter}
                      </span>
                      <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">/bln</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-slate-300 font-medium min-h-[16px]">
                        {billingCycle !== "monthly"
                          ? billedNote.starter
                          : "Paket bulanan fleksibel"}
                      </span>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-mono tabular-nums text-slate-400 line-through">
                          {originalPricing.starter}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                          {savingsBadge.starter}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-2.5 pt-2 text-sm text-slate-300">
                    {[
                      "1 Outlet aktif & pengelolaan toko inti",
                      "Katalog & menu digital responsif",
                      "Alur order simpel (Dine-in & Take Away)",
                      "Kasir POS & cetak struk thermal 58mm",
                      "QRIS Statis & tunai (0% komisi transaksi)",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-3 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-800/60 text-center text-sm font-semibold text-white transition"
                >
                  Pilih Starter
                </Link>
              </div>

              {/* Pro (Highlighted & Elevated) */}
              <div className="rounded-2xl border-2 border-[#3B82F6] bg-gradient-to-b from-[#1E3A8A] to-[#0F172A] p-7 ring-4 ring-blue-500/20 md:-translate-y-3 flex flex-col justify-between gap-6 relative shadow-2xl">
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#2563EB] border border-blue-400 text-white text-[11px] font-extrabold tracking-wider uppercase whitespace-nowrap">
                  PALING WORTH IT
                </span>
                <div className="space-y-4">
                  <div className="lg:min-h-[76px]">
                    <h3 className="text-lg font-bold text-white">Pro / Growth</h3>
                    <p className="text-xs text-blue-200 mt-1 leading-relaxed">
                      Fitur penjualan &amp; tim lengkap untuk kedai kopi, resto, dan UMKM bertumbuh.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-3xl xl:text-4xl font-extrabold font-mono tabular-nums tracking-[-0.03em] text-white whitespace-nowrap">
                        {pricing.pro}
                      </span>
                      <span className="text-xs text-blue-200 whitespace-nowrap shrink-0">/bln</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-blue-100 font-medium min-h-[16px]">
                        {billingCycle !== "monthly"
                          ? billedNote.pro
                          : "Paket bulanan fleksibel"}
                      </span>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-mono tabular-nums text-blue-200/75 line-through">
                          {originalPricing.pro}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 text-[10px] font-bold">
                          {savingsBadge.pro}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-2.5 pt-2 text-sm text-slate-100">
                    {[
                      "Semua fitur Starter + Meja QR Unlimited",
                      "Poster promo carousel di menu customer",
                      "Floating promo modal & voucher diskon",
                      "Akses tim & login Karyawan (Multi-Role)",
                      "Stok resep, opname & QRIS otomatis Midtrans",
                      "Rekap penjualan & Export Excel (3 Tab) / PDF",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-3.5 rounded-xl bg-white hover:bg-blue-50 text-center text-sm font-bold text-[#1E3A8A] transition shadow-md"
                >
                  Mulai Gratis 14 Hari
                </Link>
              </div>

              {/* Enterprise */}
              <div className="rounded-2xl border-2 border-slate-800 bg-slate-900/90 p-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="lg:min-h-[76px]">
                    <h3 className="text-lg font-bold text-white">Enterprise</h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Solusi multi-cabang &amp; pengelola food court dengan seluruh fitur Pro.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="text-3xl xl:text-4xl font-extrabold font-mono tabular-nums tracking-[-0.03em] text-white whitespace-nowrap">
                        {pricing.enterprise}
                      </span>
                      <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">/bln</span>
                    </div>
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="text-slate-300 font-medium min-h-[16px]">
                        {billingCycle !== "monthly"
                          ? billedNote.enterprise
                          : "Paket bulanan fleksibel"}
                      </span>
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span className="font-mono tabular-nums text-slate-400 line-through">
                          {originalPricing.enterprise}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                          {savingsBadge.enterprise}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl bg-blue-950/60 border border-blue-800/80 px-3.5 py-2.5 text-xs leading-relaxed text-blue-200">
                    Cabang tambahan di atas 3 outlet hanya{" "}
                    <strong className="font-mono text-white">+Rp 75.000</strong>{" "}
                    <span className="text-blue-300">/ outlet / bulan</span>.
                  </div>
                  <ul className="space-y-2.5 pt-1 text-sm text-slate-300">
                    {[
                      "Semua fitur Pro untuk hingga 3 Outlet / Tenant aktif",
                      "Laporan konsolidasi lintas cabang",
                      "Akses multi-role Owner & banyak Karyawan",
                      "Export rekap Google Sheets (3 Tab) / PDF",
                      "Pendampingan onboarding prioritas",
                    ].map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/login"
                  className="w-full py-3 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-800/60 text-center text-sm font-semibold text-white transition"
                >
                  Pilih Enterprise
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 6B. Affiliate Program Section (30% First Transaction + Cap Info) */}
        <section
          id="affiliate-info"
          className="scroll-mt-20 py-16 sm:py-20 px-4 sm:px-6 bg-white dark:bg-[#131b2b] border-t border-[#2f4a63]/10 dark:border-[#2f4a63]/50"
        >
          <div className="max-w-6xl mx-auto rounded-3xl border border-[#5b91a3]/30 bg-gradient-to-br from-[#cfeae0]/45 via-white to-[#cfeae0]/25 dark:from-[#1b273c] dark:via-[#131b2b] dark:to-[#1e3246] p-7 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#131b2b] dark:bg-[#cfeae0] text-white dark:text-[#131b2b] text-[11px] font-bold">
                  <Handshake className="w-3.5 h-3.5" />
                  <span>Program Partner Affiliate Mukaro</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#131b2b] dark:text-white">
                  Rekomendasikan Outlet Baru, Dapatkan Komisi 30% Transaksi Pertama
                </h2>
                <p className="text-sm text-[#2f4a63] dark:text-slate-300 leading-relaxed">
                  Bagikan link referral Anda ke pemilik kedai kopi, resto, atau
                  pengelola food court. Mereka mendapat{" "}
                  <strong className="text-[#131b2b] dark:text-white">
                    total 28 hari uji coba gratis
                  </strong>
                  , dan Anda menerima komisi{" "}
                  <strong className="text-[#131b2b] dark:text-white">
                    30% khusus pada pembayaran pertama
                  </strong>{" "}
                  (tidak berlaku untuk perpanjangan), dengan batas maksimum{" "}
                  <strong className="text-[#131b2b] dark:text-white">
                    Rp 100.000
                  </strong>{" "}
                  untuk paket 6 Bulan dan{" "}
                  <strong className="text-[#131b2b] dark:text-white">
                    Rp 200.000
                  </strong>{" "}
                  untuk paket Tahunan.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end justify-center">
                <div className="grid grid-cols-3 gap-2.5 w-full">
                  <div className="rounded-xl bg-white dark:bg-[#131b2b] border border-[#2f4a63]/15 dark:border-[#2f4a63] p-3 text-center">
                    <p className="text-[10px] font-semibold text-[#2f4a63] dark:text-slate-400">
                      Komisi Awal
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#131b2b] dark:text-[#cfeae0]">
                      30%
                    </p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#131b2b] border border-[#2f4a63]/15 dark:border-[#2f4a63] p-3 text-center">
                    <p className="text-[10px] font-semibold text-[#2f4a63] dark:text-slate-400">
                      Cap 6 Bulan
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#131b2b] dark:text-[#cfeae0]">
                      100rb
                    </p>
                  </div>
                  <div className="rounded-xl bg-white dark:bg-[#131b2b] border border-[#2f4a63]/15 dark:border-[#2f4a63] p-3 text-center">
                    <p className="text-[10px] font-semibold text-[#2f4a63] dark:text-slate-400">
                      Cap Tahunan
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#131b2b] dark:text-[#cfeae0]">
                      200rb
                    </p>
                  </div>
                </div>
                <Link
                  href="/affiliate"
                  className="w-full py-3 px-5 rounded-xl bg-[#131b2b] hover:bg-[#2f4a63] dark:bg-[#cfeae0] dark:hover:bg-white text-white dark:text-[#131b2b] text-sm font-bold inline-flex items-center justify-center gap-2 transition"
                >
                  <span>Gabung Program Affiliate Gratis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ 2 Independent Columns */}
        <section
          id="faq"
          className="scroll-mt-20 py-20 sm:py-24 px-4 sm:px-6 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800"
        >
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Bantuan
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-slate-900 dark:text-slate-100">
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
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-sm font-semibold transition shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Masih ada pertanyaan? Chat Admin Mukaro</span>
              </a>
            </div>
          </div>
        </section>

        {/* 8. Deep Midnight Navy CTA Banner */}
        <section className="py-16 px-4 sm:px-6 bg-white dark:bg-[#131b2b]">
          <div className="max-w-6xl mx-auto rounded-3xl bg-gradient-to-r from-[#131b2b] via-[#2f4a63] to-[#131b2b] text-white p-10 md:p-14 text-center space-y-5 border border-[#5b91a3]/30">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] max-w-2xl mx-auto">
              Siap Otomatiskan Pemesanan di Usaha Kuliner Anda?
            </h2>
            <p className="text-sm sm:text-base text-[#cfeae0] max-w-xl mx-auto">
              Daftarkan outlet Anda sekarang, cetak QR meja dalam hitungan
              menit, dan nikmati uji coba gratis 14 hari.
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#cfeae0] text-[#131b2b] hover:bg-white text-sm font-bold transition shadow-sm"
              >
                <span>Buat Akun Gratis Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer 4 Kolom + Giant Watermark */}
      <footer className="bg-[#FFFFFF] dark:bg-[#131b2b] border-t border-[#2f4a63]/15 dark:border-[#2f4a63]/60 pt-14 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 pb-12">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <MukaroLogo size="sm" showDomain />
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Platform QR Self-Order &amp; Kasir POS modern untuk kedai kopi,
              resto, warmindo, food court, hingga cloud kitchen di Indonesia.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              Produk
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href="#fitur"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  QR Self-Order
                </a>
              </li>
              <li>
                <a
                  href="#fitur"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Kasir POS &amp; Ojol
                </a>
              </li>
              <li>
                <a
                  href="#harga"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Harga Paket
                </a>
              </li>
              <li>
                <Link
                  href="/kopi-senja"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Demo Outlet
                </Link>
              </li>
              <li>
                <Link
                  href="/affiliate"
                  className="text-[#2563EB] font-semibold hover:underline"
                >
                  Program Affiliate
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              Bantuan
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <a
                  href="#cara-kerja"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Cara Kerja
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  FAQ
                </a>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-slate-900 dark:hover:text-white"
                >
                  Masuk Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              Legal
            </p>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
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
          <span className="block text-[20vw] sm:text-[160px] lg:text-[210px] font-extrabold tracking-[-0.05em] text-slate-200/75 dark:text-slate-800/60 -mb-[0.18em]">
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
