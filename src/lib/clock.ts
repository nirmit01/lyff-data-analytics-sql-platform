import { cookies, headers } from "next/headers";

/**
 * What day it is where the user is.
 *
 * The server runs on UTC. Asking it for "today" gave someone in India a new
 * daily set at 5:30 in the morning, and filed a late-evening session in New
 * York under tomorrow. A day belongs to the person, so every date the app
 * shows or stores is worked out in their time zone.
 */

export const ZONE_COOKIE = "tz";

export function isZone(zone: string | null | undefined): zone is string {
  if (!zone) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/**
 * The browser's own zone, saved by <TimeZone />. Before that first runs, the
 * zone Vercel derives from the connection. Undefined means the server's zone,
 * which is what scripts and tests get, as they have no request to read.
 */
export async function userZone(): Promise<string | undefined> {
  try {
    const saved = decodeURIComponent((await cookies()).get(ZONE_COOKIE)?.value ?? "");
    if (isZone(saved)) return saved;
    const guessed = (await headers()).get("x-vercel-ip-timezone");
    return isZone(guessed) ? guessed : undefined;
  } catch {
    return undefined;
  }
}

/** The calendar day of a moment, as yyyy-mm-dd, in the given zone. */
export function dateKey(d: Date = new Date(), zone?: string): string {
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (type: string) => part.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Calendar arithmetic on yyyy-mm-dd, untouched by clocks going forward or back. */
export function addDays(key: string, days: number): string {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Whole days from one yyyy-mm-dd to another. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** The moment a calendar day begins in the given zone. */
export function startOfDay(key: string, zone?: string): Date {
  const midnightUtc = Date.parse(`${key}T00:00:00Z`);
  // Zones run from UTC-12 to UTC+14, and day boundaries fall on quarter hours.
  const quarter = 15 * 60_000;
  let lo = Math.floor((midnightUtc - 15 * 3_600_000) / quarter);
  let hi = Math.ceil((midnightUtc + 13 * 3_600_000) / quarter);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (dateKey(new Date(mid * quarter), zone) >= key) hi = mid;
    else lo = mid + 1;
  }
  return new Date(lo * quarter);
}
