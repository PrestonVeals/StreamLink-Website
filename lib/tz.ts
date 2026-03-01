/** Shared timezone utilities — used by both ScheduleClient and StreamersPage */

const ABBR_OFFSET: Record<string, number> = {
  PST: -480, PDT: -420,
  MST: -420, MDT: -360,
  CST: -360, CDT: -300,
  EST: -300, EDT: -240,
  AKST: -540, AKDT: -480,
  HST: -600,
  UTC: 0, GMT: 0,
  BST: 60,
  CET: 60,  CEST: 120,
  EET: 120, EEST: 180,
  IST: 330,
  JST: 540, KST: 540,
  AEST: 600, AEDT: 660,
  NZST: 720, NZDT: 780,
};

const IANA_OFFSET: Record<string, number> = {
  "America/Los_Angeles": -480,
  "America/Denver":      -420,
  "America/Phoenix":     -420,
  "America/Chicago":     -360,
  "America/New_York":    -300,
  "America/Anchorage":   -540,
  "Pacific/Honolulu":    -600,
  "UTC":                 0,
  "Europe/London":       0,
  "Europe/Paris":        60,
  "Europe/Helsinki":     120,
  "Asia/Kolkata":        330,
  "Asia/Tokyo":          540,
  "Asia/Seoul":          540,
  "Australia/Sydney":    600,
  "Pacific/Auckland":    720,
};

/** Returns UTC offset in minutes for an abbreviation, IANA name, or "PST (UTC-8)" format. */
export function getOffsetMin(tz: string): number | null {
  const trimmed = tz.trim();
  const key = trimmed.toUpperCase();
  if (key in ABBR_OFFSET) return ABBR_OFFSET[key];
  if (trimmed in IANA_OFFSET) return IANA_OFFSET[trimmed];
  // Handle "PST (UTC-8)" style — extract abbreviation before first space or paren
  const abbr = trimmed.split(/[\s(]/)[0].toUpperCase();
  if (abbr in ABBR_OFFSET) return ABBR_OFFSET[abbr];
  return null;
}

/** Convert "HH:MM" in the given timezone to a UTC Date for today (or a reference date). */
export function parseTimeToUTC(timeStr: string, rawTz: string, refDate?: Date): Date | null {
  try {
    const [h, m] = timeStr.split(":").map(Number);
    if (isNaN(h) || isNaN(m)) return null;
    const offset = getOffsetMin(rawTz);
    if (offset === null) return null;
    const utcMin = h * 60 + m - offset;
    const now = refDate ?? new Date();
    // Use LOCAL date parts so "today" matches now.getDay() (local calendar day),
    // not the UTC date which may have already rolled over to the next day.
    const base = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    base.setUTCMinutes(utcMin);
    return isNaN(base.getTime()) ? null : base;
  } catch {
    return null;
  }
}
