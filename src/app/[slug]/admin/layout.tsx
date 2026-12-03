import React from "react";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { Store } from "@/types/database";
import { AdminShell } from "@/components/admin/AdminShell";
import { SubscriptionPaywall } from "@/components/admin/SubscriptionPaywall";
import { checkStoreSubscription } from "@/lib/subscription";
import {
  AdminRole,
  STAFF_COOKIE_NAME,
  verifyStaffSessionToken,
} from "@/lib/auth-role";
import {
  ensureDemoAccountsResetForToday,
  isWhitelistedDemoSlug,
} from "@/lib/demo-reset";

export const dynamic = "force-dynamic";

interface AdminLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();

  const [storeResult, authResult, cookieStore, resetResult] = await Promise.all([
    supabase.from("stores").select("*").eq("slug", slug).single(),
    supabase.auth.getUser(),
    cookies(),
    isWhitelistedDemoSlug(slug)
      ? ensureDemoAccountsResetForToday()
      : Promise.resolve(null),
  ]);

  let storeData = storeResult.data;
  if (resetResult?.reset) {
    const { data: refreshedStore } = await supabase
      .from("stores")
      .select("*")
      .eq("slug", slug)
      .single();
    if (refreshedStore) {
      storeData = refreshedStore;
    }
  }

  if (!storeData) {
    notFound();
  }

  const store = storeData as Store;
  const user = authResult.data.user;

  let userRole: AdminRole | null = null;
  let staffName: string | undefined;

  if (user && store.owner_id === user.id) {
    userRole = "owner";
  } else {
    const staffToken = cookieStore.get(STAFF_COOKIE_NAME)?.value;
    const staffSession = verifyStaffSessionToken(staffToken);
    if (staffSession && staffSession.storeId === store.id) {
      userRole = "staff";
      staffName = staffSession.staffName;
    }
  }

  if (!userRole) {
    redirect("/login?reason=auth_required");
  }

  const { isExpired, formattedExpiredAt } = checkStoreSubscription(store);
  if (isExpired) {
    return (
      <SubscriptionPaywall
        store={store}
        formattedExpiredAt={formattedExpiredAt}
      />
    );
  }

  let ownerStores: Store[] = [store];
  if (userRole === "owner" && user) {
    const { data: ownerStoresData } = await supabase
      .from("stores")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true });

    if (ownerStoresData && ownerStoresData.length > 0) {
      ownerStores = ownerStoresData as Store[];
    }
  }

  return (
    <AdminShell
      store={store}
      ownerStores={ownerStores}
      userEmail={user?.email || ""}
      userRole={userRole}
      staffName={staffName}
    >
      {children}
    </AdminShell>
  );
}
