import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { createStaffSessionToken, STAFF_COOKIE_NAME } from "@/lib/auth-role";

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
    const cleanStaffName = (body.staffName || "").trim() || "Karyawan";

    if (!cleanSlug || !cleanPin) {
      return NextResponse.json(
        { error: "Slug outlet dan PIN karyawan wajib diisi." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: store, error } = await supabase
      .from("stores")
      .select("id, slug, name, staff_pin")
      .eq("slug", cleanSlug)
      .single();

    if (error || !store) {
      return NextResponse.json(
        { error: "Outlet dengan slug tersebut tidak ditemukan." },
        { status: 404 }
      );
    }

    const expectedPin = (store.staff_pin || "1234").trim();
    if (cleanPin !== expectedPin) {
      return NextResponse.json(
        { error: "PIN karyawan tidak sesuai." },
        { status: 401 }
      );
    }

    // Best-effort update of active_staff_name
    await supabase
      .from("stores")
      .update({ active_staff_name: cleanStaffName })
      .eq("id", store.id);

    const token = createStaffSessionToken({
      storeId: store.id,
      storeSlug: store.slug,
      staffName: cleanStaffName,
      role: "staff",
      exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
    });

    const res = NextResponse.json({
      ok: true,
      slug: store.slug,
      staffName: cleanStaffName,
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
