import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Creates a server-side Supabase client using SUPABASE_SERVICE_ROLE_KEY
 * to bypass RLS for trusted internal jobs (e.g. daily demo reset).
 * Returns null when SUPABASE_SERVICE_ROLE_KEY is not configured.
 */
export function createAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    return null;
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
