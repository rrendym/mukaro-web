"use client";

import React, { useState, useSyncExternalStore } from "react";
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
  Users,
  KeyRound,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { slugify } from "@/lib/format";
import { MukaroLogo } from "@/components/MukaroLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getStoredReferralCode } from "@/components/ReferralTracker";
import { TRIAL_DAYS_REFERRAL, TRIAL_DAYS_STANDARD } from "@/lib/subscription";
import { DEMO_ACCOUNTS_SUMMARY } from "@/lib/demo-data";

function subscribeNoop() {
  return () => {};
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [loginRole, setLoginRole] = useState<"owner" | "staff">("owner");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [staffSlug, setStaffSlug] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffPin, setStaffPin] = useState("");
  const [businessMode, setBusinessMode] = useState<"fnb" | "retail">("fnb");
  const [storeName, setStoreName] = useState("");
  const [storeSlug, setStoreSlug] = useState("");
  const storedRefCode = useSyncExternalStore(
    subscribeNoop,
    getStoredReferralCode,
    () => ""
  );
  const [referralInput, setReferralInput] = useState<string | null>(null);
  const referralCode =
    referralInput !== null ? referralInput : storedRefCode;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleStoreNameChange = (val: string) => {
    setStoreName(val);
    setStoreSlug(slugify(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      if (mode === "login" && loginRole === "staff") {
        const res = await fetch("/api/auth/staff-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: staffSlug.trim().toLowerCase(),
            staffName: staffName.trim(),
            pin: staffPin.trim(),
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          slug?: string;
          error?: string;
        };
        if (!res.ok || !data.ok || !data.slug) {
          throw new Error(data.error || "Gagal masuk sebagai karyawan.");
        }
        router.push(`/${data.slug}/admin/orders`);
        router.refresh();
        return;
      }

      if (mode === "login") {
        const { data: authData, error: authError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (authError) throw authError;
        if (!authData.user) throw new Error("Gagal mendapatkan data pengguna.");

        const { data: storeData, error: storeError } = await supabase
          .from("stores")
          .select("slug")
          .eq("owner_id", authData.user.id)
          .limit(1)
          .single();

        const superadminEmail = (
          process.env.NEXT_PUBLIC_SUPERADMIN_EMAIL || ""
        )
          .toLowerCase()
          .trim();
        const isSuperadmin =
          Boolean(superadminEmail) &&
          (authData.user.email || "").toLowerCase().trim() === superadminEmail;

        if (storeError || !storeData) {
          if (isSuperadmin) {
            router.push("/superadmin");
            router.refresh();
            return;
          }

          const { data: partnerProfile } = await supabase
            .from("affiliate_profiles")
            .select("user_id")
            .eq("user_id", authData.user.id)
            .maybeSingle();

          if (partnerProfile) {
            router.push("/partner");
            router.refresh();
            return;
          }

          throw new Error(
            "Akun ini belum memiliki toko terdaftar. Silakan daftar toko baru."
          );
        }

        router.push(`/${storeData.slug}/admin/menu`);
        router.refresh();
      } else {
        const cleanSlug = slugify(storeSlug);
        if (!storeName.trim() || !cleanSlug) {
          throw new Error("Nama toko dan slug URL wajib diisi.");
        }

        const { data: authData, error: signUpError } =
          await supabase.auth.signUp({
            email,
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

          let { data: insertedStore, error: insertError } = await supabase
            .from("stores")
            .insert({
              owner_id: authData.user.id,
              name: storeName.trim(),
              slug: cleanSlug,
              tagline: "Selamat datang di toko kami",
              business_mode: businessMode,
              subscription_status: "trial",
              referred_by_code: validRefCode,
              expired_at: expiredAt,
            })
            .select("id")
            .single();

          if (
            insertError &&
            insertError.message.toLowerCase().includes("business_mode")
          ) {
            const retry = await supabase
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
            insertedStore = retry.data;
            insertError = retry.error;
          }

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

          router.push(`/${cleanSlug}/admin/menu`);
          router.refresh();
        } else {
          setInfo(
            "Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi sebelum login."
          );
          setMode("login");
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan autentikasi.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#E0F2FE_0%,#F0F9FF_38%,#FFFFFF_100%)] dark:bg-none dark:bg-[#090D16] text-[#0F172A] dark:text-slate-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:text-slate-100 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link
              href="/kopi-senja"
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition"
            >
              Lihat Demo Menu &rarr;
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-slate-800 rounded-2xl shadow-sm p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <MukaroLogo size="sm" showDomain />
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-[#0F172A] dark:text-slate-100 pt-2">
              {mode === "login"
                ? loginRole === "staff"
                  ? "Masuk Karyawan / Kasir"
                  : "Masuk Dashboard Owner"
                : mode === "register"
                  ? "Daftarkan Toko Baru"
                  : "Reset Password"}
            </h1>
            <p className="text-xs text-[#475569] dark:text-slate-400 leading-relaxed">
              {mode === "login"
                ? loginRole === "staff"
                  ? "Masuk menggunakan Slug Outlet dan PIN Karyawan untuk mengelola pesanan masuk & kasir."
                  : "Kelola menu, kasir POS, stok bahan baku, dan QR outlet Anda."
                : mode === "register"
                  ? "Buat akun owner dan mulai gunakan menu digital Mukaro gratis 14 hari."
                  : "Masukkan email akun Anda untuk menerima tautan pemulihan password."}
            </p>
          </div>

          {mode !== "forgot" && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F8FAFC] dark:bg-[#090D16] border border-[#E2E8F0] dark:border-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setInfo(null);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    mode === "login"
                      ? "bg-white dark:bg-[#111827] text-[#0F172A] dark:text-slate-100 shadow-xs border border-[#E2E8F0] dark:border-slate-800"
                      : "text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100"
                  }`}
                >
                  Masuk
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                    setInfo(null);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    mode === "register"
                      ? "bg-white dark:bg-[#111827] text-[#0F172A] dark:text-slate-100 shadow-xs border border-[#E2E8F0] dark:border-slate-800"
                      : "text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-slate-100"
                  }`}
                >
                  Daftar Toko
                </button>
              </div>

              {mode === "login" && (
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900/60 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRole("owner");
                      setError(null);
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                      loginRole === "owner"
                        ? "bg-[#2563EB] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Owner Outlet
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRole("staff");
                      setError(null);
                    }}
                    className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                      loginRole === "staff"
                        ? "bg-[#2563EB] text-white shadow-xs"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    Karyawan / Kasir
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          {info && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 text-xs text-emerald-700 font-medium">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Nama Kafe / Resto
                  </label>
                  <div className="relative">
                    <StoreIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => handleStoreNameChange(e.target.value)}
                      placeholder="Contoh: Kopi Senja"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 text-sm focus:outline-none focus:border-[#2563EB] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Slug URL Toko
                  </label>
                  <div className="flex items-center rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden focus-within:border-[#2563EB] transition">
                    <span className="px-3 py-2.5 bg-[#F8FAFC] dark:bg-[#090D16] text-xs font-mono font-medium text-[#475569] dark:text-slate-400 border-r border-[#E2E8F0] dark:border-slate-800">
                      mukaro.id/
                    </span>
                    <input
                      type="text"
                      required
                      value={storeSlug}
                      onChange={(e) => setStoreSlug(slugify(e.target.value))}
                      placeholder="kopi-senja"
                      className="flex-1 px-3 py-2.5 text-sm font-mono focus:outline-none bg-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Jenis Usaha
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBusinessMode("fnb")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                        businessMode === "fnb"
                          ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300"
                          : "border-[#E2E8F0] dark:border-slate-800 text-[#475569] dark:text-slate-400"
                      }`}
                    >
                      F&amp;B &amp; Kuliner
                    </button>
                    <button
                      type="button"
                      onClick={() => setBusinessMode("retail")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                        businessMode === "retail"
                          ? "border-[#2563EB] bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-blue-300"
                          : "border-[#E2E8F0] dark:border-slate-800 text-[#475569] dark:text-slate-400"
                      }`}
                    >
                      Retail &amp; Toko
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Kode Referral Partner (Opsional • Total 28 Hari Trial)
                  </label>
                  <div className="relative">
                    <Gift className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) =>
                        setReferralInput(e.target.value.toUpperCase())
                      }
                      placeholder="Contoh: MKR88A"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-transparent text-sm font-mono uppercase focus:outline-none focus:border-[#2563EB] transition"
                    />
                  </div>
                </div>
              </>
            )}

            {mode === "login" && loginRole === "staff" ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Slug Outlet *
                  </label>
                  <div className="flex items-center rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden focus-within:border-[#2563EB] transition">
                    <span className="px-3 py-2.5 bg-[#F8FAFC] dark:bg-[#090D16] text-xs font-mono font-medium text-[#475569] dark:text-slate-400 border-r border-[#E2E8F0] dark:border-slate-800">
                      mukaro.id/
                    </span>
                    <input
                      type="text"
                      required
                      value={staffSlug}
                      onChange={(e) => setStaffSlug(slugify(e.target.value))}
                      placeholder="kopi-senja"
                      className="flex-1 px-3 py-2.5 text-sm font-mono focus:outline-none bg-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Nama Karyawan / Kasir
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={staffName}
                      onChange={(e) => setStaffName(e.target.value)}
                      placeholder="Contoh: Budi (Shift Pagi)"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-transparent text-sm focus:outline-none focus:border-[#2563EB] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    PIN Karyawan *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      inputMode="numeric"
                      value={staffPin}
                      onChange={(e) => setStaffPin(e.target.value)}
                      placeholder="Masukkan PIN dari Owner"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-transparent text-sm font-mono focus:outline-none focus:border-[#2563EB] transition"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
                    Demo outlet: slug <code className="font-mono font-bold">kopi-senja</code> • PIN default <code className="font-mono font-bold">1234</code>
                  </p>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100 mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@kopisenja.id"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 text-sm focus:outline-none focus:border-[#2563EB] transition"
                    />
                  </div>
                </div>

                {mode !== "forgot" && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-[#0F172A] dark:text-slate-100">
                        Password
                      </label>
                      {mode === "login" && (
                        <button
                          type="button"
                          onClick={() => {
                            setMode("forgot");
                            setError(null);
                            setInfo(null);
                          }}
                          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
                        >
                          Lupa password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 text-sm focus:outline-none focus:border-[#2563EB] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0F172A] dark:text-slate-100"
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
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === "login"
                  ? "Masuk Dashboard"
                  : mode === "register"
                    ? "Buat Toko Sekarang"
                    : "Kirim Tautan Reset Password"}
              </span>
            </button>

            {mode === "forgot" && (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setInfo(null);
                }}
                className="w-full py-2 text-xs font-semibold text-[#475569] dark:text-slate-400 hover:text-[#0F172A] dark:text-slate-100 transition"
              >
                &larr; Kembali ke halaman Masuk
              </button>
            )}
          </form>
        </div>

        {/* Quick Access 3 Demo Accounts (Starter, Pro, Enterprise) */}
        <div className="bg-white/90 dark:bg-[#111827]/95 border border-[#E2E8F0] dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#0F172A] dark:text-slate-100">
              Akses Cepat 3 Akun Demo
            </p>
            <span className="text-[10px] font-mono text-[#475569] dark:text-slate-400">
              PIN Karyawan: 1234
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {DEMO_ACCOUNTS_SUMMARY.map((demo) => (
              <div
                key={demo.slug}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#090D16] border border-[#E2E8F0] dark:border-slate-800"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 text-[10px] font-extrabold uppercase">
                      {demo.tier}
                    </span>
                    <span className="text-xs font-bold text-[#0F172A] dark:text-slate-100 truncate">
                      {demo.name}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-[#475569] dark:text-slate-400 mt-0.5 truncate">
                    /{demo.slug} • {demo.statusLabel}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`/${demo.slug}`}
                    className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#111827] text-[11px] font-bold text-[#0F172A] dark:text-slate-200 hover:border-[#2563EB] transition"
                  >
                    Menu
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setLoginRole("staff");
                      setStaffSlug(demo.slug);
                      setStaffName(`Kasir ${demo.tier}`);
                      setStaffPin(demo.staffPin);
                      setError(null);
                      setInfo(
                        `Form Karyawan diisi untuk ${demo.name} (/${demo.slug}). Klik Masuk untuk mencoba.`
                      );
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[11px] font-bold transition"
                  >
                    Login Staf
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
