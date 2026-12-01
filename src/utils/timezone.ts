import tzlookup from '@photostructure/tz-lookup';

/**
 * IANA-timezone helpers built on Intl, plus an offline coordinates -> timezone lookup.
 * astronomy-engine works in UTC; these convert a user's local calendar day to
 * UTC instants and format UTC instants back into the user's local HH:mm.
 */

/** Offset (localTime - UTC) in milliseconds for `instant` in `timeZone`. */
export function tzOffsetMs(instant: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(instant);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  // Intl formats hour "24" at midnight for some engines — normalise to 0.
  const hour = map.hour === '24' ? 0 : Number(map.hour);
  const asUTC = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    hour,
    Number(map.minute),
    Number(map.second),
  );
  return asUTC - instant.getTime();
}

/** UTC Date for a wall-clock time (y-m-d h:min) in `timeZone`. */
export function zonedToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const utcGuess = Date.UTC(year, month - 1, day, hour, minute);
  // Two-pass correction handles the DST edge where the offset itself shifts.
  let offset = tzOffsetMs(new Date(utcGuess), timeZone);
  let result = new Date(utcGuess - offset);
  offset = tzOffsetMs(result, timeZone);
  result = new Date(utcGuess - offset);
  return result;
}

/** Local start-of-day (00:00) UTC instant for an ISO date in `timeZone`. */
export function localMidnightUtc(isoDate: string, timeZone: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return zonedToUtc(y, m, d, 0, 0, timeZone);
}

/** Format a UTC instant as local "HH:mm" in `timeZone`. */
export function formatLocalTime(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(instant);
}

/** Local calendar date "YYYY-MM-DD" of a UTC instant in `timeZone`. */
export function formatLocalIsoDate(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);
}

/** Format a UTC instant as a calendar date in `timeZone` (day/month/year). */
export function formatLocalDate(
  instant: Date,
  timeZone: string,
  locale = 'ru-RU',
): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(instant);
}

/**
 * Calendar date plus local "HH:mm" of a UTC instant in `timeZone`, e.g.
 * "3 октября 2026 г., 09:12" — for events whose exact moment matters (eclipse maximum,
 * retrograde stations).
 */
export function formatLocalDateTime(
  instant: Date,
  timeZone: string,
  locale = 'ru-RU',
): string {
  return `${formatLocalDate(instant, timeZone, locale)}, ${formatLocalTime(instant, timeZone)}`;
}

/** The device's IANA timezone, with a safe fallback. */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Kyiv';
  } catch {
    return 'Europe/Kyiv';
  }
}

// --- timezone of a place ----------------------------------------------------

const zoneCache = new Map<string, string>();

function isValidZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/**
 * IANA timezone of a point on Earth (offline lookup), e.g. (40.71, -74.01) ->
 * "America/New_York". All dates and times for a chosen city are computed and shown in
 * the city's own time, not the device's. Falls back to the device zone if the lookup
 * fails or the browser does not know the zone.
 */
export function timeZoneAt(lat: number, lon: number): string {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  let zone = zoneCache.get(key);
  if (!zone) {
    try {
      const found = tzlookup(lat, lon);
      zone = isValidZone(found) ? found : deviceTimeZone();
    } catch {
      zone = deviceTimeZone();
    }
    zoneCache.set(key, zone);
  }
  return zone;
}

/** Today's date "YYYY-MM-DD" in `timeZone` (the chosen city may already be on another day). */
export function todayIn(timeZone: string): string {
  return formatLocalIsoDate(new Date(), timeZone);
}

/** "UTC+2", "UTC−4", "UTC+5:30" for `timeZone` at `instant` (daylight saving included). */
export function utcOffsetLabel(timeZone: string, instant: Date = new Date()): string {
  const minutes = Math.round(tzOffsetMs(instant, timeZone) / 60000);
  const sign = minutes < 0 ? '−' : '+';
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}
