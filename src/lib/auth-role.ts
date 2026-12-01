import { createHmac, timingSafeEqual } from "crypto";

export type AdminRole = "owner" | "staff";

export const STAFF_COOKIE_NAME = "mukaro_staff_session";

export const STAFF_ALLOWED_SUBPATHS = ["/orders", "/pos", "/guide"] as const;

export interface StaffSessionPayload {
  storeId: string;
  storeSlug: string;
  staffName: string;
  role: "staff";
  exp: number;
}

export function isStaffAllowedPath(slug: string, pathname: string): boolean {
  const base = `/${slug}/admin`;
  return STAFF_ALLOWED_SUBPATHS.some(
    (sub) => pathname === `${base}${sub}` || pathname.startsWith(`${base}${sub}/`)
  );
}

function getSigningSecret(): string {
  return (
    process.env.STAFF_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "mukaro-staff-session-fallback-secret"
  );
}

export function createStaffSessionToken(payload: StaffSessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifyStaffSessionToken(
  token: string | undefined | null
): StaffSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;

  const expectedSig = createHmac("sha256", getSigningSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8")
    ) as StaffSessionPayload;
    if (
      !parsed ||
      parsed.role !== "staff" ||
      !parsed.storeId ||
      !parsed.storeSlug ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
