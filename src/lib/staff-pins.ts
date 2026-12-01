import { Store } from "@/types/database";

export function sanitizePinInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 6);
}

export function isValidStaffPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin.trim());
}

export function generateUniquePin(usedPins: Set<string>, startSeed = 1001): string {
  let candidate = startSeed;
  while (usedPins.has(String(candidate)) && candidate < 9999) {
    candidate += 1;
  }
  return String(candidate);
}

/**
 * Normalizes `stores.staff_pins` (jsonb) into a clean Record<staffName, pin>.
 * Ensures every staff member in `staffList` has a unique numeric PIN when initialized.
 */
export function normalizeStaffPinsMap(
  raw: unknown,
  staffList: string[] = [],
  fallbackPin?: string | null
): Record<string, string> {
  let parsedObj: Record<string, unknown> = {};

  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    parsedObj = raw as Record<string, unknown>;
  } else if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        parsedObj = parsed as Record<string, unknown>;
      }
    } catch {
      parsedObj = {};
    }
  }

  const result: Record<string, string> = {};
  const usedPins = new Set<string>();

  for (const name of staffList) {
    const rawPin = parsedObj[name];
    const clean = typeof rawPin === "string" ? sanitizePinInput(rawPin) : "";
    if (isValidStaffPin(clean) && !usedPins.has(clean)) {
      result[name] = clean;
      usedPins.add(clean);
    }
  }

  // Assign unique fallback PINs for staff members without one yet
  const cleanFallback =
    typeof fallbackPin === "string" ? sanitizePinInput(fallbackPin) : "";

  for (const name of staffList) {
    if (result[name]) continue;
    if (isValidStaffPin(cleanFallback) && !usedPins.has(cleanFallback)) {
      result[name] = cleanFallback;
      usedPins.add(cleanFallback);
    } else {
      const nextPin = generateUniquePin(usedPins, 1234 + usedPins.size);
      result[name] = nextPin;
      usedPins.add(nextPin);
    }
  }

  return result;
}

export function findDuplicateStaffPins(
  pinsMap: Record<string, string>,
  staffList: string[]
): string[] {
  const seen = new Map<string, string>();
  const duplicates: string[] = [];

  for (const name of staffList) {
    const pin = (pinsMap[name] || "").trim();
    if (!pin) continue;
    if (seen.has(pin)) {
      if (!duplicates.includes(pin)) duplicates.push(pin);
    } else {
      seen.set(pin, name);
    }
  }

  return duplicates;
}

export function matchStaffByPin(
  store: Pick<Store, "staff_pins" | "staff_list" | "staff_pin">,
  inputPin: string,
  requestedName?: string
): { matched: boolean; staffName: string } {
  const cleanPin = inputPin.trim();
  const cleanReqName = (requestedName || "").trim();
  if (!cleanPin) return { matched: false, staffName: "" };

  const rawPins = store.staff_pins;
  const hasIndividualPins =
    rawPins &&
    typeof rawPins === "object" &&
    !Array.isArray(rawPins) &&
    Object.keys(rawPins).length > 0;

  if (hasIndividualPins) {
    const entries = Object.entries(rawPins);

    // If staff name is explicitly provided, check exact match (case-insensitive)
    if (cleanReqName) {
      const matchedByName = entries.find(
        ([name]) => name.toLowerCase() === cleanReqName.toLowerCase()
      );
      if (matchedByName) {
        return matchedByName[1].trim() === cleanPin
          ? { matched: true, staffName: matchedByName[0] }
          : { matched: false, staffName: "" };
      }
    }

    // Otherwise identify staff member directly from their unique PIN
    const matchedByPin = entries.find(([, pin]) => String(pin).trim() === cleanPin);
    if (matchedByPin) {
      return { matched: true, staffName: matchedByPin[0] };
    }

    return { matched: false, staffName: "" };
  }

  // Backward-compatible fallback for legacy stores without staff_pins
  const legacyPin = (store.staff_pin || "1234").trim();
  if (cleanPin === legacyPin) {
    const fallbackName =
      cleanReqName ||
      (Array.isArray(store.staff_list) && store.staff_list[0]) ||
      "Karyawan";
    return { matched: true, staffName: fallbackName };
  }

  return { matched: false, staffName: "" };
}
