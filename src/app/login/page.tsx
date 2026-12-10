"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Lock,
  Mail,
  Store as StoreIcon,
  Eye,
  EyeOff,
  Gift,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { slugify } from "@/lib/format";
import { MukaroLogo } from "@/components/MukaroLogo";
import { getStoredReferralCode } from "@/components/ReferralTracker";
import { TRIAL_DAYS_REFERRAL, TRIAL_DAYS_STANDARD } from "@/lib/subscription";

const REMEMBER_EMAIL_KEY = "mukaro_remember_email";

const HERO_SLIDES = [
  {
    headline: "Kelola Meja, Kasir POS, dan Dapur dalam Satu Layar",
    subline:
      "Pelanggan scan QR di meja, pesanan langsung masuk ke kasir dan layar dapur secara real-time.",
  },
  {
    headline: "Kontrol Stok Resep & Multi-Cabang Tanpa Ribet",
    subline:
      "Pantau HPP, pemotongan bahan baku otomatis, dan rekap penjualan lintas outlet Pro & Enterprise.",
  },
  {
    headline: "0% Potongan Komisi untuk Setiap Transaksi",
    subline:
      "Terima QRIS otomatis maupun tunai langsung ke rekening usaha Anda dengan laporan harian rapi.",
  },
];

function subscribeNoop() {
  return () => {};
}

function getAuthRequiredFlag(): boolean {
  if (typeof window === "undefined") return false;
  return (
    new URLSearchParams(window.location.search).get("reason") ===
    "auth_required"
  );
}

function getInitialRememberedEmail(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(REMEMBER_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const rememberedEmail = useSyncExternalStore(
    subscribeNoop,
    getInitialRememberedEmail,
    () => ""
  );
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const email = emailInput !== null ? emailInput : rememberedEmail;
  const [rememberMe, setRememberMe] = useState(true);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [storeSlug, setStoreSlug] = useState("");
  const storedRefCode = useSyncExternalStore(
    subscribeNoop,
    getStoredReferralCode,
    () => ""
  );
  const [referralInput, setReferralInput] = useState<string | null>(null);
  const referralCode = (
    referralInput !== null ? referralInput : storedRefCode
  )
    .trim()
    .toUpperCase();
  const [activeSlide, setActiveSlide] = useState(0);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const authRequiredFromUrl = useSyncExternalStore(
    subscribeNoop,
    getAuthRequiredFlag,
    () => false
  );
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);
  const [resendingVerification, setResendingVerification] = useState(false);
  const displayedError =
    error ||
    (authRequiredFromUrl && !loading && !redirecting
      ? "Sesi login belum terbaca atau telah berakhir. Silakan masuk kembali."
      : null);
  const redirectFallbackTimerRef = useRef<number | null>(null);
  const redirectTimeoutTimerRef = useRef<number | null>(null);

  const clearRedirectTimers = () => {
    if (redirectFallbackTimerRef.current !== null) {
      window.clearTimeout(redirectFallbackTimerRef.current);
      redirectFallbackTimerRef.current = null;
    }
    if (redirectTimeoutTimerRef.current !== null) {
      window.clearTimeout(redirectTimeoutTimerRef.current);
      redirectTimeoutTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearRedirectTimers();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, []);

  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    setStoreSlug(slugify(val));
  };

  const navigateToDashboard = (targetPath: string) => {
    clearRedirectTimers();
    setRedirecting(true);
    router.replace(targetPath);

    // Fallback hard navigation if soft-navigation stalls or cookies need a full request
    redirectFallbackTimerRef.current = window.setTimeout(() => {
      if (window.location.pathname === "/login") {
        window.location.assign(targetPath);
      }
    }, 1500);

    // Safety timeout so the UI never stays stuck on "Membuka Dashboard..."
    redirectTimeoutTimerRef.current = window.setTimeout(() => {
      setRedirecting(false);
      setLoading(false);
      setError(
        "Proses membuka dashboard memakan waktu terlalu lama. Silakan coba masuk kembali."
      );
    }, 9000);
  };

  const withTimeout = async <T,>(
    promise: PromiseLike<T>,
    timeoutMs = 9500,
    timeoutMessage = "Koneksi ke server terlalu lama. Silakan coba lagi."
  ): Promise<T> => {
    let timerId: number | undefined;
    try {
      return await Promise.race([
        Promise.resolve(promise),
        new Promise<never>((_, reject) => {
          timerId = window.setTimeout(() => {
            reject(new Error(timeoutMessage));
          }, timeoutMs);
        }),
      ]);
    } finally {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || redirecting) return;
    setError(null);
    setInfo(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local."
      );
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === "forgot") {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );
        if (resetErr) throw resetErr;
        setInfo(
          "Tautan reset password telah dikirim ke email Anda. Silakan cek kotak masuk atau folder spam."
        );
        return;
      }

      if (mode === "login") {
        try {
          if (rememberMe && email.trim()) {
            window.localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
          } else {
            window.localStorage.removeItem(REMEMBER_EMAIL_KEY);
          }
        } catch {
          // Ignore storage errors
        }

        const { data: authData, error: authError } = await withTimeout(
          supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })
        );

        if (authError) throw authError;
        if (!authData.user) throw new Error("Gagal mendapatkan data pengguna.");

        // Ensure session cookie is persisted before querying stores & redirecting
        await withTimeout(supabase.auth.getSession());

        const { data: storeData, error: storeError } = await withTimeout(
          supabase
            .from("stores")
            .select("id, slug, name, owner_id")
            .eq("owner_id", authData.user.id)
            .order("created_at", { ascending: true })
            .limit(1)
            .maybeSingle()
        );

        if (storeError) throw storeError;

        if (!storeData) {
          const superadminEmail = (
            process.env.NEXT_PUBLIC_SUPERADMIN_EMAIL || ""
          )
            .toLowerCase()
            .trim();
          const isSuperadmin =
            Boolean(superadminEmail) &&
            (authData.user.email || "").toLowerCase().trim() === superadminEmail;

          if (isSuperadmin) {
            navigateToDashboard("/superadmin");
            return;
          }

          const { data: partnerProfile } = await supabase
            .from("affiliate_profiles")
            .select("user_id")
            .eq("user_id", authData.user.id)
            .maybeSingle();

          if (partnerProfile) {
            navigateToDashboard("/partner");
            return;
          }

          throw new Error(
            "Akun ini belum memiliki toko terdaftar. Silakan daftar toko baru."
          );
        }

        navigateToDashboard(`/${storeData.slug}/admin/menu`);
      } else {
        const trimmedEmail = email.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          throw new Error(
            "Format email belum valid. Pastikan menggunakan email aktif (contoh: nama@gmail.com)."
          );
        }

        const cleanSlug = slugify(storeSlug);
        if (!storeName.trim() || !cleanSlug) {
          throw new Error("Nama toko dan slug URL wajib diisi.");
        }

        const { data: authData, error: signUpError } =
          await supabase.auth.signUp({
            email: trimmedEmail,
            password,
          });

        if (signUpError) throw signUpError;

        if (!authData.user) {
          throw new Error("Pendaftaran gagal. Silakan coba lagi.");
        }

        if (authData.session) {
          const cleanRef = referralCode.trim().toUpperCase();
          let validReferrerId: string | null = null;
          let validRefCode: string | null = null;
          let isSelfReferral = false;
          let selfRefProfileUserId: string | null = null;

          if (cleanRef) {
            const { data: refProfile } = await supabase
              .from("affiliate_profiles")
              .select("user_id, referral_code")
              .eq("referral_code", cleanRef)
              .maybeSingle();

            if (refProfile) {
              if (refProfile.user_id === authData.user.id) {
                isSelfReferral = true;
                selfRefProfileUserId = refProfile.user_id;
              } else {
                validReferrerId = refProfile.user_id;
                validRefCode = refProfile.referral_code;
              }
            }
          }

          const trialDays =
            validReferrerId && !isSelfReferral
              ? TRIAL_DAYS_REFERRAL
              : TRIAL_DAYS_STANDARD;
          const expiredAt = new Date(
            Date.now() + trialDays * 24 * 60 * 60 * 1000
          ).toISOString();

          const { data: insertedStore, error: insertError } = await supabase
            .from("stores")
            .insert({
              owner_id: authData.user.id,
              name: storeName.trim(),
              slug: cleanSlug,
              tagline: "Selamat datang di toko kami",
              subscription_status: "trial",
              referred_by_code: validRefCode,
              expired_at: expiredAt,
            })
            .select("id")
            .single();

          if (insertError) throw insertError;

          if (validReferrerId && insertedStore) {
            await supabase.from("affiliate_commissions").insert({
              referrer_user_id: validReferrerId,
              referred_store_id: insertedStore.id,
              plan_name: "pro",
              commission_amount: 29700,
              status: "pending_trial",
            });
          } else if (isSelfReferral && selfRefProfileUserId && insertedStore) {
            await supabase.from("affiliate_commissions").insert({
              referrer_user_id: selfRefProfileUserId,
              referred_store_id: insertedStore.id,
              plan_name: "pro",
              commission_amount: 0,
              status: "invalid_self_referral",
            });
          }

          navigateToDashboard(`/${cleanSlug}/admin/menu`);
        } else {
          setPendingVerificationEmail(trimmedEmail);
          setInfo(
            `Pendaftaran berhasil! Kami telah mengirim tautan verifikasi ke ${trimmedEmail}. Cek kotak masuk atau folder Spam/Promosi, lalu klik tautan sebelum masuk untuk mulai gratis 1 bulan (30 hari).`
          );
          setMode("login");
        }
      }
    } catch (err) {
      clearRedirectTimers();
      setRedirecting(false);
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan autentikasi.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerificationEmail || resendingVerification) return;
    setResendingVerification(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: resendErr } = await supabase.auth.resend({
        type: "signup",
        email: pendingVerificationEmail,
      });
      if (resendErr) throw resendErr;
      setInfo(
        `Email verifikasi berhasil dikirim ulang ke ${pendingVerificationEmail}. Silakan cek kotak masuk atau folder Spam/Promosi.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim ulang email verifikasi. Coba beberapa saat lagi."
      );
    } finally {
      setResendingVerification(false);
    }
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div className="h-[100dvh] max-h-[100dvh] w-full overflow-hidden bg-[#0B1120] p-1.5 sm:p-3 lg:p-4 flex flex-col lg:grid lg:grid-cols-12 gap-2 sm:gap-3 lg:gap-4 select-none sm:select-auto">
      {/* Left Hero Panel */}
      <section className="relative lg:col-span-7 rounded-[20px] overflow-hidden min-h-[96px] sm:min-h-[168px] lg:h-full flex flex-col justify-between p-3.5 sm:p-6 lg:p-9 shrink-0 lg:shrink bg-[#0F172A] animate-page-enter">
        {/* Static Cafe / Business Atmosphere Background */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1600&q=80')",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#090D16]/95 via-[#090D16]/65 to-[#090D16]/45"
          aria-hidden="true"
        />

        {/* Top Bar inside Hero */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center">
            <MukaroLogo size="md" textClassName="text-white" />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-sm text-xs font-semibold text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Beranda</span>
          </Link>
        </div>

        {/* Bottom Pitch & Dot Indicators */}
        <div className="relative z-10 max-w-xl space-y-2.5 sm:space-y-4">
          <div key={activeSlide} className="space-y-1.5 sm:space-y-2 animate-page-enter">
            <h2 className="text-lg sm:text-2xl lg:text-[2rem] font-extrabold tracking-[-0.03em] leading-tight text-white">
              {currentSlide.headline}
            </h2>
            <p className="hidden sm:block text-xs lg:text-sm text-slate-200/90 leading-relaxed max-w-lg">
              {currentSlide.subline}
            </p>
          </div>

          <div
            className="flex items-center gap-2 pt-0.5"
            role="tablist"
            aria-label="Highlight fitur Mukaro"
          >
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={slide.headline}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "w-7 bg-[#2563EB]"
                      : "w-2 bg-white/60 hover:bg-white/90"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Right Login Card */}
      <main className="lg:col-span-5 flex-1 min-h-0 bg-[#FEFEFE] text-[#0F172A] rounded-[20px] border border-slate-200/80 shadow-2xl px-4 py-3.5 sm:px-8 sm:py-6 lg:px-10 lg:py-8 flex flex-col justify-center overflow-y-auto animate-modal-enter">
        <div className="w-full max-w-sm mx-auto space-y-3 sm:space-y-4">
          {/* Card Heading */}
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-[-0.03em] text-[#161515]">
              {mode === "login"
                ? "Selamat Datang Kembali!"
                : mode === "register"
                  ? "Daftarkan Usaha Baru"
                  : "Reset Password"}
            </h1>
            <p className="text-xs text-[#475569] leading-relaxed">
              {mode === "login"
                ? "Masuk sebagai Owner atau Karyawan (akun Pro & Enterprise) melalui satu form terpadu."
                : mode === "register"
                  ? "Catat penjualan harian, stok, dan rekapan bulanan dengan mudah — gratis 1 bulan pertama."
                  : "Masukkan email akun Anda untuk menerima tautan pemulihan password."}
            </p>
          </div>

          {displayedError && (
            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] sm:text-xs text-rose-700 font-medium leading-snug">
              {displayedError}
            </div>
          )}

          {info && (
            <div className="px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] sm:text-xs text-emerald-800 font-medium leading-snug space-y-2">
              <p>{info}</p>
              {pendingVerificationEmail && (
                <button
                  type="button"
                  disabled={resendingVerification}
                  onClick={handleResendVerification}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold transition disabled:opacity-60 cursor-pointer"
                >
                  {resendingVerification && (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  )}
                  <span>
                    {resendingVerification
                      ? "Mengirim ulang..."
                      : "Kirim Ulang Email Verifikasi"}
                  </span>
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3.5">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-[11px] font-semibold text-[#161515] mb-1">
                    Nama Usaha / Toko / Warung
                  </label>
                  <div className="relative">
                    <StoreIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => handleStoreNameChange(e.target.value)}
                      placeholder="Contoh: Warung Mbak Sari / Kopi Senja"
                      className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm text-[#0F172A] focus:outline-none focus:border-[#161515] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#161515] mb-1">
                      Link Toko (Otomatis)
                    </label>
                    <div className="flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#161515] transition">
                      <span className="pl-2.5 pr-1 py-2 text-[11px] font-mono text-slate-400 bg-slate-50 border-r border-slate-200 shrink-0 select-none">
                        mukaro.id/
                      </span>
                      <input
                        type="text"
                        required
                        value={storeSlug}
                        onChange={(e) => setStoreSlug(slugify(e.target.value))}
                        placeholder="warung-sari"
                        className="w-full min-w-0 px-2 py-2 bg-white text-xs font-mono text-[#0F172A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#161515] mb-1">
                      Kode Referral (Opsional)
                    </label>
                    <div className="relative">
                      <Gift className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        value={referralCode}
                        onChange={(e) =>
                          setReferralInput(
                            e.target.value.toUpperCase().replace(/\s+/g, "")
                          )
                        }
                        placeholder="MKR88A"
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono uppercase text-[#0F172A] focus:outline-none focus:border-[#161515] transition"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#161515] mb-1">
                {mode === "register" ? "Email Aktif (untuk Verifikasi)" : "Email"}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={
                    mode === "register"
                      ? "contoh@gmail.com"
                      : "nama@outletanda.id"
                  }
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#161515] transition"
                />
              </div>
            </div>

            {mode !== "forgot" && (
              <div>
                <label className="block text-xs font-semibold text-[#161515] mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#161515] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#161515] transition cursor-pointer"
                    aria-label="Toggle password"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === "login" && (
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <label className="inline-flex items-center gap-2 text-xs text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 accent-[#161515] cursor-pointer"
                  />
                  <span>Ingat saya</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition cursor-pointer"
                >
                  Lupa password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || redirecting}
              className="w-full py-2.5 sm:py-3 rounded-xl bg-[#161515] hover:bg-[#272626] active:scale-[0.99] text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-sm"
            >
              {(loading || redirecting) && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              <span>
                {redirecting
                  ? "Membuka Dashboard..."
                  : loading
                    ? "Memverifikasi..."
                    : mode === "login"
                      ? "Masuk"
                      : mode === "register"
                        ? "Buat Toko Sekarang"
                        : "Kirim Tautan Reset Password"}
              </span>
            </button>

            {mode === "forgot" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setInfo(null);
                }}
                className="w-full py-1.5 text-xs font-semibold text-[#475569] hover:text-[#161515] transition cursor-pointer"
              >
                &larr; Kembali ke halaman Masuk
              </button>
            ) : mode === "login" ? (
              <p className="text-center text-xs text-[#475569] pt-1">
                Belum punya outlet Mukaro?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                    setInfo(null);
                  }}
                  className="font-bold text-[#2563EB] hover:text-[#1D4ED8] transition cursor-pointer"
                >
                  Daftar Toko
                </button>
              </p>
            ) : (
              <p className="text-center text-xs text-[#475569] pt-1">
                Sudah memiliki akun?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setInfo(null);
                  }}
                  className="font-bold text-[#2563EB] hover:text-[#1D4ED8] transition cursor-pointer"
                >
                  Masuk sekarang
                </button>
              </p>
            )}
          </form>
        </div>
      </main>
    </div>
  );
}
