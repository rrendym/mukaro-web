import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createStaffSessionToken, STAFF_COOKIE_NAME } from "@/lib/auth-role";
import { matchStaffByPin } from "@/lib/staff-pins";
import { Store } from "@/types/database";

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase belum dikonfigurasi." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as {
      slug?: string;
      pin?: string;
      staffName?: string;
    };

    const cleanSlug = (body.slug || "").trim().toLowerCase();
    const cleanPin = (body.pin || "").trim();

    if (!cleanSlug || !cleanPin) {
      return NextResponse.json(
        { error: "Slug outlet dan PIN karyawan wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient() ?? (await createClient());

    let { data: store, error } = await supabase
      .from("stores")
      .select("id, slug, name, staff_pin, staff_list, staff_pins")
      .eq("slug", cleanSlug)
      .single();

    if (error && error.message.toLowerCase().includes("staff_pins")) {
      const retry = await supabase
        .from("stores")
        .select("id, slug, name, staff_pin, staff_list")
        .eq("slug", cleanSlug)
        .single();
      store = retry.data ? { ...retry.data, staff_pins: null } : null;
      error = retry.error;
    }

    if (error || !store) {
      return NextResponse.json(
        { error: "Outlet dengan slug tersebut tidak ditemukan." },
        { status: 404 }
      );
    }

    const result = matchStaffByPin(
      store as Pick<Store, "staff_pins" | "staff_list" | "staff_pin">,
      cleanPin,
      body.staffName
    );

    if (!result.matched) {
      return NextResponse.json(
        { error: "PIN karyawan tidak sesuai atau nama tidak cocok." },
        { status: 401 }
      );
    }

    const resolvedStaffName = result.staffName || "Karyawan";

    // Best-effort update of active_staff_name
    await supabase
      .from("stores")
      .update({ active_staff_name: resolvedStaffName })
      .eq("id", store.id);

    const token = createStaffSessionToken({
      storeId: store.id,
      storeSlug: store.slug,
      staffName: resolvedStaffName,
      role: "staff",
      exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
    });

    const res = NextResponse.json({
      ok: true,
      slug: store.slug,
      staffName: resolvedStaffName,
    });

    res.cookies.set(STAFF_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 12 * 60 * 60,
    });

    return res;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal memproses login karyawan.",
      },
      { status: 500 }
    );
  }
}
