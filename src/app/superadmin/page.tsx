import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  AffiliateCommission,
  AffiliateProfile,
  Store,
} from "@/types/database";
import { SuperadminClient } from "@/components/superadmin/SuperadminClient";
import {
  DEFAULT_LANDING_PROMO,
  LANDING_PROMO_KEY,
  mergeLandingPromo,
} from "@/lib/promo-settings";
import {
  AFFILIATE_SETTINGS_KEY,
  DEFAULT_AFFILIATE_SETTINGS,
  mergeAffiliateSettings,
} from "@/lib/affiliate-settings";
import type { TenantClassificationOverride } from "@/lib/subscription";

const TENANT_OVERRIDES_KEY = "superadmin_tenant_classifications";
const ARCHIVED_TENANTS_KEY = "superadmin_archived_tenants";

export const dynamic = "force-dynamic";

export default async function SuperadminPage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const superadminEmail = (
    process.env.SUPERADMIN_EMAIL ||
    process.env.NEXT_PUBLIC_SUPERADMIN_EMAIL ||
    ""
  )
    .toLowerCase()
    .trim();

  if (!user) {
    redirect("/login");
  }

  const userEmail = (user.email || "").toLowerCase().trim();
  if (!superadminEmail || userEmail !== superadminEmail) {
    redirect("/");
  }

  const [
    { data: storesData },
    { data: profilesData },
    { data: commissionsData },
    { data: menusRows },
    { data: ordersRows },
    { data: promoRow },
    { data: affiliateSettingsRow },
    { data: tenantOverridesRow },
    { data: archivedTenantsRow },
  ] = await Promise.all([
    supabase
      .from("stores")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("affiliate_profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("affiliate_commissions")
      .select(
        "*, stores(id, name, slug, owner_id, wa_number, subscription_status, plan_tier, expired_at)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("menus").select("store_id"),
    supabase.from("orders").select("store_id"),
    supabase
      .from("app_settings")
      .select("value")
      .eq("key", LANDING_PROMO_KEY)
      .maybeSingle(),
    supabase
      .from("app_settings")
      .select("value")
      .eq("key", AFFILIATE_SETTINGS_KEY)
      .maybeSingle(),
    supabase
      .from("app_settings")
      .select("value")
      .eq("key", TENANT_OVERRIDES_KEY)
      .maybeSingle(),
    supabase
      .from("app_settings")
      .select("value")
      .eq("key", ARCHIVED_TENANTS_KEY)
      .maybeSingle(),
  ]);

  const menuCounts: Record<string, number> = {};
  for (const row of (menusRows as { store_id: string }[] | null) || []) {
    menuCounts[row.store_id] = (menuCounts[row.store_id] || 0) + 1;
  }

  const orderCounts: Record<string, number> = {};
  for (const row of (ordersRows as { store_id: string }[] | null) || []) {
    orderCounts[row.store_id] = (orderCounts[row.store_id] || 0) + 1;
  }

  const initialPromoConfig = promoRow?.value
    ? mergeLandingPromo(promoRow.value)
    : DEFAULT_LANDING_PROMO;

  const initialAffiliateSettings = affiliateSettingsRow?.value
    ? mergeAffiliateSettings(affiliateSettingsRow.value)
    : DEFAULT_AFFILIATE_SETTINGS;

  const ownerEmails: Record<string, string> = {};
  const adminClient = createAdminClient();
  if (adminClient) {
    try {
      const { data: usersPage } = await adminClient.auth.admin.listUsers({
        perPage: 1000,
      });
      for (const u of usersPage?.users || []) {
        if (u.id && u.email) {
          ownerEmails[u.id] = u.email;
        }
      }
    } catch {
      // Ignore if admin API is unavailable
    }
  }

  const initialTenantOverrides =
    tenantOverridesRow?.value &&
    typeof tenantOverridesRow.value === "object" &&
    !Array.isArray(tenantOverridesRow.value)
      ? (tenantOverridesRow.value as Record<
          string,
          TenantClassificationOverride
        >)
      : {};

  const initialArchivedTenants =
    archivedTenantsRow?.value &&
    typeof archivedTenantsRow.value === "object" &&
    !Array.isArray(archivedTenantsRow.value)
      ? (archivedTenantsRow.value as Record<string, string>)
      : {};

  return (
    <SuperadminClient
      initialStores={(storesData as Store[]) || []}
      initialProfiles={(profilesData as AffiliateProfile[]) || []}
      initialCommissions={(commissionsData as AffiliateCommission[]) || []}
      menuCounts={menuCounts}
      orderCounts={orderCounts}
      ownerEmails={ownerEmails}
      initialTenantOverrides={initialTenantOverrides}
      initialArchivedTenants={initialArchivedTenants}
      initialPromoConfig={initialPromoConfig}
      initialAffiliateSettings={initialAffiliateSettings}
      adminEmail={user.email || ""}
    />
  );
}
