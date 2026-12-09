import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { STAFF_COOKIE_NAME, verifyStaffSessionToken } from "@/lib/auth-role";

export async function GET(req: NextRequest) {
  const staffToken = req.cookies.get(STAFF_COOKIE_NAME)?.value;
  const staffSession = verifyStaffSessionToken(staffToken);
  if (staffSession?.storeSlug) {
    return NextResponse.redirect(
      new URL(`/${staffSession.storeSlug}/admin/orders`, req.url)
    );
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: storeData } = await supabase
          .from("stores")
          .select("slug")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();

        if (storeData?.slug) {
          return NextResponse.redirect(
            new URL(`/${storeData.slug}/admin`, req.url)
          );
        }

        const superadminEmail = (
          process.env.SUPERADMIN_EMAIL ||
          process.env.NEXT_PUBLIC_SUPERADMIN_EMAIL ||
          ""
        )
          .toLowerCase()
          .trim();

        if (
          superadminEmail &&
          (user.email || "").toLowerCase().trim() === superadminEmail
        ) {
          return NextResponse.redirect(new URL("/superadmin", req.url));
        }
      }
    } catch {
      // Fall back to login if session check fails
    }
  }

  return NextResponse.redirect(new URL("/login", req.url));
}
